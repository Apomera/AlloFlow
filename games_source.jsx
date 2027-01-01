let _alloW2DTFn = null;
function _alloW2DT(key, english, params) {
  const fn = typeof _alloW2DTFn === 'function'
    ? _alloW2DTFn
    : (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  let value = '';
  try { value = fn ? fn(key, params) : ''; } catch (_) { value = ''; }
  const out = (typeof value === 'string' && value && value !== key) ? value : english;
  if (params && typeof params === 'object') {
    return String(out).replace(/\{([^{}]+)\}/g, (m, k) => (params[k] !== undefined && params[k] !== null ? String(params[k]) : m));
  }
  return out;
}
// Only the active printable activity participates in paged layout. Hide sibling
// app branches with display:none so they cannot leave blank pages behind.
const GlossaryPrintStyles = () => <style>{`
  .glossary-matching-sheet { display:none; }
  @media print {
    @page { margin:12mm; }
    body:has(.allo-glossary-print-dialog) { background:#fff !important; }
    body:has(.allo-glossary-print-dialog) *:not(:has(.allo-glossary-print-dialog)):not(.allo-glossary-print-dialog):not(.allo-glossary-print-dialog *) { display:none !important; }
    body *:has(.allo-glossary-print-dialog), .allo-glossary-print-dialog {
      display:block !important; position:static !important; overflow:visible !important;
      height:auto !important; min-height:0 !important; max-height:none !important;
      width:100% !important; max-width:none !important; margin:0 !important; padding:0 !important;
      transform:none !important; contain:none !important; box-shadow:none !important; backdrop-filter:none !important;
    }
    .allo-glossary-print-dialog { color:#000 !important; background:#fff !important; }
    .allo-glossary-print-dialog,.allo-glossary-print-dialog * { animation:none !important; transition:none !important; opacity:1 !important; color:#000 !important; text-shadow:none !important; }
    .allo-glossary-print-dialog .no-print,.allo-glossary-print-dialog .sr-only { display:none !important; }
    .allo-glossary-print-dialog :is(.overflow-hidden,.overflow-auto,.overflow-y-auto,.overflow-x-auto) { overflow:visible !important; height:auto !important; max-height:none !important; }
    .glossary-matching-dialog > div { display:none !important; }
    .glossary-matching-sheet { display:block !important; font:11pt/1.4 Arial,sans-serif; }
    .glossary-matching-sheet h2 { font-size:20pt; text-align:center; margin:0 0 12pt; }
    .glossary-matching-sheet table { table-layout:fixed; width:100%; border-collapse:collapse; margin-top:12pt; }
    .glossary-matching-sheet td { padding:10pt 8pt; border-bottom:1px solid #777; vertical-align:top; overflow-wrap:anywhere; }
    .glossary-matching-sheet tr { break-inside:avoid; }
    .glossary-matching-sheet td:first-child { width:38%; }
    .glossary-crossword-dialog > .flex-grow { display:block !important; }
    .glossary-crossword-dialog [data-help-key="crossword_grid"] { grid-template-columns:repeat(var(--crossword-columns),minmax(0,1fr)) !important; width:160mm !important; max-width:100% !important; gap:0 !important; padding:0 !important; border:0 !important; break-inside:avoid; background:#fff !important; }
    .glossary-crossword-dialog [role="gridcell"] { width:100% !important; height:auto !important; aspect-ratio:1; box-shadow:none !important; background:#fff !important; }
    .glossary-crossword-dialog [role="gridcell"]:not([aria-disabled="true"]) { border:1px solid #555; }
    .glossary-crossword-dialog [role="gridcell"] > span { font-size:7pt !important; }
    .glossary-crossword-dialog .crossword-entered-letter { display:none !important; }
    .glossary-crossword-dialog [data-help-key="crossword_clues_list"] { display:block !important; width:100% !important; height:auto !important; break-inside:auto !important; border:0 !important; }
    .glossary-crossword-dialog [data-help-key="crossword_clues_list"] .flex-grow { display:block !important; column-count:2; column-gap:20pt; }
    .glossary-crossword-dialog [data-help-key="crossword_clues_list"] li { break-inside:avoid; }
    .glossary-crossword-dialog [data-help-key="crossword_clues_list"] button { min-height:0 !important; padding:2pt !important; font:10pt/1.4 Arial,sans-serif; color:#000 !important; background:#fff !important; }
    .glossary-crossword-dialog .break-before-page { break-before:page !important; }
    .glossary-bingo-dialog #bingo-print-area { position:static !important; display:block !important; }
    .glossary-bingo-dialog #bingo-print-area > div { display:flex !important; width:100% !important; max-width:170mm; margin:0 auto !important; padding:8mm !important; aspect-ratio:auto !important; break-inside:avoid; break-after:page; box-shadow:none !important; }
    .glossary-bingo-dialog #bingo-print-area > div:last-child { break-after:auto; }
    .glossary-bingo-dialog #bingo-print-area > div > .grid { aspect-ratio:1 !important; }
    .glossary-bingo-dialog #bingo-print-area .grid > div { min-width:0; overflow:visible !important; font-size:11pt !important; color:#000 !important; background:#fff !important; border-color:#555 !important; }
    .glossary-bingo-dialog #bingo-print-area span { min-width:0; max-width:100%; overflow-wrap:anywhere; color:#000 !important; }
    .glossary-bingo-dialog .bingo-modal-container,.glossary-bingo-dialog .bingo-scroll-container { margin:0 !important; padding:0 !important; }
  }
`}</style>;

// Gemini Canvas ignores window.print() on the app (sandboxed iframe), so the
// Matching, Crossword and Bingo sheets print from a window of their own: the
// dialog as rendered plus the page's stylesheets, so the print rules above lay
// it out exactly as before. Without a window it tries the app itself; a refused
// print fires no beforeprint, so the user is told instead of left guessing.
const printGlossarySheet = (node, labels = {}) => {
  if (!node || typeof document === 'undefined') return false;
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const tell = message => {
    if (!message) return;
    if (window.AlloFlowUX && typeof window.AlloFlowUX.toast === 'function') window.AlloFlowUX.toast(message, 'error');
    else if (typeof window.alloAnnounce === 'function') window.alloAnnounce(message, 'assertive');
  };
  let win = null;
  try { win = window.open('', '_blank'); } catch (_) { win = null; }
  if (win) {
    try { win.opener = null; } catch (_) {}
    try {
      const root = document.documentElement;
      const doc = win.document;
      doc.documentElement.lang = String(root.lang || 'en');
      doc.documentElement.dir = String(root.dir || 'ltr');
      while (doc.head.firstChild) doc.head.removeChild(doc.head.firstChild);
      while (doc.body.firstChild) doc.body.removeChild(doc.body.firstChild);
      const addMeta = (attrs) => {
        const m = doc.createElement('meta');
        Object.keys(attrs).forEach(k => m.setAttribute(k, attrs[k]));
        doc.head.appendChild(m);
      };
      addMeta({ charset: 'utf-8' });
      addMeta({ name: 'viewport', content: 'width=device-width,initial-scale=1' });
      addMeta({ 'http-equiv': 'Content-Security-Policy', content: "default-src 'none'; style-src 'self' 'unsafe-inline' https: blob:; img-src data: blob:; font-src 'self' data: https:; base-uri 'none'; form-action 'none'; object-src 'none';" });
      addMeta({ name: 'referrer', content: 'no-referrer' });
      const titleEl = doc.createElement('title');
      titleEl.textContent = String(labels.title || '');
      doc.head.appendChild(titleEl);
      Array.from(document.querySelectorAll('style, link[rel="stylesheet"]')).forEach(el => {
        if (el.tagName === 'LINK') {
          const href = String(el.href || '');
          if (/^(?:https?:|\/|blob:)/i.test(href)) {
            const linkEl = doc.createElement('link');
            linkEl.rel = 'stylesheet';
            linkEl.href = href;
            doc.head.appendChild(linkEl);
          }
        } else {
          const styleEl = doc.createElement('style');
          styleEl.textContent = el.textContent || '';
          doc.head.appendChild(styleEl);
        }
      });
      const barStyle = doc.createElement('style');
      barStyle.textContent = '.allo-print-bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px 16px;font:14px system-ui,sans-serif;background:#fff;color:#111;position:relative;z-index:2147483647}.allo-print-bar button{font:600 15px system-ui,sans-serif;padding:10px 18px;border:0;border-radius:8px;background:#1e40af;color:#fff;cursor:pointer}@media print{.allo-print-bar{display:none!important}}';
      doc.head.appendChild(barStyle);
      const bar = doc.createElement('div');
      bar.className = 'allo-print-bar';
      const printBtn = doc.createElement('button');
      printBtn.type = 'button';
      printBtn.setAttribute('data-allo-print-trigger', 'true');
      printBtn.textContent = String(labels.print || 'Print');
      printBtn.addEventListener('click', () => { try { win.focus(); win.print(); } catch (_) {} });
      const hintSpan = doc.createElement('span');
      hintSpan.textContent = String(labels.hint || '');
      bar.appendChild(printBtn);
      bar.appendChild(hintSpan);
      doc.body.appendChild(bar);
      const clonedNode = doc.importNode(node, true);
      if (clonedNode && typeof clonedNode.querySelectorAll === 'function') {
        clonedNode.querySelectorAll('script,iframe,object,embed,base,meta[http-equiv="refresh"]').forEach(s => s.remove());
      }
      doc.body.appendChild(clonedNode);
      let printed = false;
      const fire = () => { if (printed) return; printed = true; try { win.focus(); win.print(); } catch (_) { /* its own Print button remains */ } };
      if (win.document.readyState === 'complete') setTimeout(fire, 300);
      else { win.addEventListener('load', () => setTimeout(fire, 100)); setTimeout(fire, 3000); }
      return true;
    } catch (_) { /* could not write the window: fall through */ }
  }
  let fired = false;
  const onBefore = () => { fired = true; };
  window.addEventListener('beforeprint', onBefore);
  try { window.print(); } catch (_) {}
  window.removeEventListener('beforeprint', onBefore);
  if (!fired) {
    try {
      const root = document.documentElement;
      const htmlLang = esc(String((root && root.lang) || 'en'));
      const htmlDir = (root && root.dir === 'rtl') ? 'rtl' : 'ltr';
      const clone = node.cloneNode(true);
      if (clone && typeof clone.querySelectorAll === 'function') {
        clone.querySelectorAll('script,iframe,object,embed,base,meta[http-equiv="refresh"]').forEach(s => s.remove());
      }
      const inlineCss = Array.from(document.querySelectorAll('style')).map(el => el.textContent || '').join('\n');
      const safeDoc = '<!doctype html><html lang="' + htmlLang + '" dir="' + htmlDir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'self\' \'unsafe-inline\' https: blob:; img-src data: blob:; font-src \'self\' data: https:; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer"><title>' + esc(labels.title || 'Printable Sheet') + '</title><style>' + inlineCss.replace(/<\/style/gi, '<\\/style') + '</style></head><body>' + (clone ? clone.outerHTML : '') + '</body></html>';
      const blob = new Blob([safeDoc], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = String(labels.title || 'printable-sheet').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 56) || 'printable-sheet';
      a.href = url;
      a.download = slug + '.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
      if (window.AlloFlowUX && typeof window.AlloFlowUX.toast === 'function') {
        window.AlloFlowUX.toast('Printing was blocked here — downloaded printable HTML sheet instead.', 'info');
      } else if (typeof window.alloAnnounce === 'function') {
        window.alloAnnounce('Printing was blocked here — downloaded printable HTML sheet instead.', 'polite');
      }
      return true;
    } catch (_) {
      tell(labels.blocked);
    }
  }
  return fired;
};
// Already-translated strings: the print-window hint is shared with the Word
// Sounds lesson script, which says the same thing.
const glossarySheetPrintLabels = (t, title) => ({
  title,
  print: t('common.print') || 'Print',
  hint: t('word_sounds.di_script_print_hint') || 'If the print dialog does not open, press Ctrl+P (or Cmd+P on a Mac).',
  blocked: t('toasts.pop_up_blocked_allow_pop') || 'Pop-up blocked — please allow pop-ups for this site to print',
});

// ═══════════════════════════════════════════════════════════════════════════
// Token hygiene and script support, shared by every letter-based activity.
//
// A glossary term arrives carrying two things the activity must not treat as
// letters: the emoji the model was told to add when Universal Settings has
// emoji on ("Include a relevant emoji for each term",
// generate_dispatcher_source.jsx:2080/2121 — the glossary schema has no
// separate emoji field, so it lands inside `term`), and whatever punctuation
// the source text carried in. Anything that scrambles, matches, or fills a
// grid works on LETTERS; the surrounding UI still shows the term as written.
//
// Two traps these helpers exist to close:
//
//   1. `str.split('')` and `str[i]` iterate UTF-16 code UNITS. Every
//      pictographic emoji is non-BMP, so a code-unit split tears it into two
//      lone surrogates, which render as the question-mark-in-a-box glyph.
//      ZWJ sequences (family emoji) and skin-tone modifiers tear the same way
//      even under a code-POINT split. Use gameGraphemes().
//
//   2. `/[^A-ZÀ-ÿ]/` keeps ASCII plus Latin-1 and deletes everything else. It
//      silently erases every letter of Arabic, Chinese, Cyrillic, Greek,
//      Hebrew, Hindi, Japanese, Korean and Thai, and also of Latin-script
//      languages whose letters sit above U+00FF: Vietnamese (ơ ư ạ), Polish
//      (ł ą ę), Turkish (ğ ş ı), Czech, Romanian. Use \p{L} with the u flag.
//
// Note for future greps: \b in a JS regex is ASCII-only. It does not mark a
// word boundary next to any of the letters above, so never reach for it here.
// ═══════════════════════════════════════════════════════════════════════════

// Whole emoji presentation sequences: keycaps, regional-indicator flag pairs,
// and a pictographic base plus any variation selectors / skin-tone modifiers /
// ZWJ continuations. Matching the whole sequence is what stops a naive split
// from tearing a family emoji into three people and two invisible joiners.
//
// Built from a string rather than a literal so the invisible code points stay
// as reviewable escapes: 200D is the zero-width joiner, FE0E/FE0F are the
// text/emoji variation selectors, 20E3 is the combining enclosing keycap, and
// 1F3FB-1F3FF are the five skin-tone modifiers. A literal one of any of these
// is a zero-width character in the source that nobody can see in a diff.
var GAME_EMOJI_MODIFIERS = '[\\uFE0E\\uFE0F\\u{1F3FB}-\\u{1F3FF}]*';
var GAME_EMOJI_SEQUENCE_RE = new RegExp(
  '(?:[#*0-9]\\uFE0F?\\u20E3'
  + '|[\\u{1F1E6}-\\u{1F1FF}]{2}'
  + '|\\p{Extended_Pictographic}' + GAME_EMOJI_MODIFIERS
  + '(?:\\u200D\\p{Extended_Pictographic}' + GAME_EMOJI_MODIFIERS + ')*'
  + ')', 'gu');
var GAME_EMOJI_JOINER_RE = new RegExp('[\\u200D\\uFE0E\\uFE0F]', 'g');

var stripGameEmoji = function(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(GAME_EMOJI_SEQUENCE_RE, '')
    .replace(GAME_EMOJI_JOINER_RE, ''); // orphaned joiners / variation selectors
};

// The decoration itself, so an activity can keep showing it beside the word.
var firstGameEmoji = function(value) {
  if (value === null || value === undefined) return '';
  var found = String(value).match(GAME_EMOJI_SEQUENCE_RE);
  return found && found.length ? found[0] : '';
};

// Grapheme clusters, not code points. Intl.Segmenter keeps Devanagari matras,
// Thai vowel signs, Arabic harakat and Hangul jamo attached to their base, so
// one entry really is one printed cell. Array.from is the fallback: still code
// points, still better than split('').
var _gameSegmenter;
var gameGraphemes = function(value) {
  var text = (value === null || value === undefined) ? '' : String(value);
  if (!text) return [];
  if (_gameSegmenter === undefined) {
    try {
      _gameSegmenter = (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function')
        ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
        : null;
    } catch (_e) { _gameSegmenter = null; }
  }
  if (_gameSegmenter) {
    try {
      return Array.from(_gameSegmenter.segment(text), function(part) { return part.segment; });
    } catch (_e) { /* fall through */ }
  }
  return Array.from(text);
};

// Letters, marks and digits only. Digits stay because real terms carry them
// (H2O, 1st Amendment) and the word search has always allowed them.
var gameWordLetters = function(value) {
  var bare = stripGameEmoji(value);
  if (!bare) return '';
  try { bare = bare.normalize('NFC'); } catch (_e) { /* older engine, use as-is */ }
  return bare.replace(/[^\p{L}\p{M}\p{N}]/gu, '');
};

// Case + UDL diacritic/script folding for typed answer checks (WordScrambleGame).
// Strips Latin combining marks (so "fotosintesis" matches "fotosíntesis"),
// folds Hawaiian ʻokina, Vietnamese đ/Đ, Polish ł/Ł, and Turkish dotless ı/İ
// so learners on standard keyboards are never blocked, and normalizes Arabic
// alef/yeh/harakat & Hebrew niqqud/finals consistently with ClozeInput and CrosswordGame.
var gameFoldAnswer = function(value) {
  var letters = gameWordLetters(value);
  if (!letters) return '';
  if (/[\u0600-\u06FF]/.test(letters)) {
    return gameNormalizeGridLetters(letters, 'arabic').toLowerCase();
  }
  if (/[\u0590-\u05FF]/.test(letters)) {
    return gameNormalizeGridLetters(letters, 'hebrew').toLowerCase();
  }
  letters = letters
    .replace(/[\u02BB\u02BC\u02B9\u02BA']/g, '')
    .replace(/[\u0110\u0111]/g, 'd')
    .replace(/[\u0141\u0142]/g, 'l')
    .replace(/[\u0130\u0131]/g, 'i');
  try {
    letters = letters.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
  } catch (_e) {}
  return letters.toLowerCase();
};

// Split a raw glossary term into the parts each activity needs:
//   display  the term exactly as authored, for headings and review screens
//   emoji    the decoration, to render beside the word rather than inside it
//   plain    the term minus emoji, still spaced and punctuated
//   letters  letters only, the string an activity may scramble or grid-fill
//   cells    those letters as grapheme clusters, one per printed square
var gameTermParts = function(rawTerm) {
  var display = ((rawTerm === null || rawTerm === undefined) ? '' : String(rawTerm)).trim();
  var letters = gameWordLetters(display);
  return {
    display: display,
    emoji: firstGameEmoji(display),
    plain: stripGameEmoji(display).replace(/\s+/g, ' ').trim(),
    letters: letters,
    cells: gameGraphemes(letters)
  };
};

// ── Script classification ──────────────────────────────────────────────────
// Used to pick a grid direction, a sensible minimum word length, and to be
// honest in the UI about what a letter grid can and cannot represent.
var GAME_SCRIPT_TESTS = [
  { id: 'han',        rtl: false, re: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u },
  { id: 'hangul',     rtl: false, re: /\p{Script=Hangul}/u },
  { id: 'arabic',     rtl: true,  re: /\p{Script=Arabic}/u },
  { id: 'hebrew',     rtl: true,  re: /\p{Script=Hebrew}/u },
  { id: 'thaana',     rtl: true,  re: /\p{Script=Thaana}/u },
  { id: 'thai',       rtl: false, re: /[\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u },
  { id: 'indic',      rtl: false, re: /[\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gujarati}\p{Script=Gurmukhi}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Sinhala}\p{Script=Oriya}]/u },
  { id: 'cyrillic',   rtl: false, re: /\p{Script=Cyrillic}/u },
  { id: 'greek',      rtl: false, re: /\p{Script=Greek}/u },
  { id: 'ethiopic',   rtl: false, re: /\p{Script=Ethiopic}/u },
  { id: 'georgian',   rtl: false, re: /\p{Script=Georgian}/u },
  { id: 'armenian',   rtl: false, re: /\p{Script=Armenian}/u },
  { id: 'tibetan',    rtl: false, re: /\p{Script=Tibetan}/u },
  { id: 'latin',      rtl: false, re: /\p{Script=Latin}/u }
];

// Dominant script of a word list, by letter count rather than first hit, so a
// stray Latin brand name inside an Arabic glossary does not flip the grid.
var gameScriptOf = function(value) {
  var letters = gameWordLetters(value);
  if (!letters) return 'unknown';
  var best = 'unknown';
  var bestCount = 0;
  for (var i = 0; i < GAME_SCRIPT_TESTS.length; i++) {
    var test = GAME_SCRIPT_TESTS[i];
    var count = 0;
    var chars = Array.from(letters);
    for (var c = 0; c < chars.length; c++) if (test.re.test(chars[c])) count++;
    if (count > bestCount) { bestCount = count; best = test.id; }
  }
  return best;
};

var gameScriptIsRtl = function(scriptId) {
  for (var i = 0; i < GAME_SCRIPT_TESTS.length; i++) {
    if (GAME_SCRIPT_TESTS[i].id === scriptId) return GAME_SCRIPT_TESTS[i].rtl;
  }
  return false;
};

// Scripts where a written word is normally two to four printed characters, so
// the alphabetic "at least three letters" floor would reject nearly everything.
// Measured: with a floor of 3, a Hindi list of प्रकाश / पौधा / जल placed one
// word and no intersections, because जल is two grapheme clusters. Devanagari
// and its siblings pack a consonant and its vowel sign into one cluster, so
// they count like CJK, not like an alphabet.
var GAME_SHORT_WORD_SCRIPTS = { han: true, hangul: true, thai: true, indic: true, ethiopic: true, tibetan: true };

var gameMinGridLength = function(scriptId) {
  return GAME_SHORT_WORD_SCRIPTS[scriptId] ? 2 : 3;
};

// The letter-grid equivalent of case folding: forms that a writer varies
// freely but a puzzle must treat as one square.
//   Arabic  strip harakat and tatweel, unify the alef and yeh variants
//   Hebrew  final forms become their medial form (a letter mid-word is medial)
// Combining marks are invisible in source, so these ranges are built from
// escapes rather than typed as literals:
//   0610-061A, 064B-065F, 0670, 06D6-06ED  Arabic harakat and Quranic marks
//   0640                                   tatweel, a pure stretch character
//   0622/0623/0625/0671 -> 0627            alef variants collapse to bare alef
//   0649 -> 064A                           alef maqsura collapses to yeh
//   0591-05C7                              Hebrew niqqud and cantillation
//   05DA/05DD/05DF/05E3/05E5               Hebrew final forms -> medial forms
var GAME_ARABIC_MARKS_RE = new RegExp('[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]', 'g');
var GAME_ARABIC_ALEF_RE = new RegExp('[\\u0622\\u0623\\u0625\\u0671]', 'g');
var GAME_ARABIC_YEH_RE = new RegExp('\\u0649', 'g');
var GAME_ARABIC_BARE_ALEF = '\u0627';
var GAME_ARABIC_BARE_YEH = '\u064A';
var GAME_HEBREW_MARKS_RE = new RegExp('[\\u0591-\\u05BD\\u05BF\\u05C1\\u05C2\\u05C4\\u05C5\\u05C7]', 'g');
var GAME_HEBREW_FINALS_RE = new RegExp('[\\u05DA\\u05DD\\u05DF\\u05E3\\u05E5]', 'g');
var GAME_HEBREW_FINALS = {
  '\u05DA': '\u05DB', '\u05DD': '\u05DE', '\u05DF': '\u05E0',
  '\u05E3': '\u05E4', '\u05E5': '\u05E6'
};

var gameNormalizeGridLetters = function(value, scriptId) {
  var letters = gameWordLetters(value);
  if (!letters) return '';
  if (scriptId === 'arabic') {
    letters = letters
      .replace(GAME_ARABIC_MARKS_RE, '')
      .replace(GAME_ARABIC_ALEF_RE, GAME_ARABIC_BARE_ALEF)
      .replace(GAME_ARABIC_YEH_RE, GAME_ARABIC_BARE_YEH);
  } else if (scriptId === 'hebrew') {
    letters = letters
      .replace(GAME_HEBREW_MARKS_RE, '')
      .replace(GAME_HEBREW_FINALS_RE, function(ch) { return GAME_HEBREW_FINALS[ch] || ch; });
  }
  return letters.toUpperCase();
};

// Keep scrambling bounded: a repeated-character term such as "AAA" has no
// alternate ordering and must never recurse forever.
var SCRAMBLE_MAX_SHUFFLE_ATTEMPTS = 16;
// Scrambles graphemes, so a term whose letters carry combining marks (Hindi,
// Thai, Arabic) shuffles whole printed characters instead of detaching a
// vowel sign from its consonant.
var canScrambleWord = function(word) {
  var letters = gameWordLetters(word);
  if (!letters) return false;
  var chars = gameGraphemes(letters);
  return chars.length > 1 && new Set(chars.map(function(char) { return char.toLocaleLowerCase(); })).size > 1;
};
var scrambleWord = function(word) {
  var original = gameWordLetters(word);
  if (!original || !canScrambleWord(original)) return original;
  for (var attempt = 0; attempt < SCRAMBLE_MAX_SHUFFLE_ATTEMPTS; attempt++) {
    var arr = gameGraphemes(original);
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    var result = arr.join('');
    if (result !== original) return result;
  }
  var fallback = gameGraphemes(original);
  for (var swapIndex = 1; swapIndex < fallback.length; swapIndex++) {
    if (fallback[swapIndex] !== fallback[0]) {
      var swap = fallback[0];
      fallback[0] = fallback[swapIndex];
      fallback[swapIndex] = swap;
      break;
    }
  }
  return fallback.join('');
};

const useReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

const getGameDialogFocusable = (dialog) => dialog ? Array.from(dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((element) => element.getClientRects().length > 0 && element.getAttribute('aria-hidden') !== 'true') : [];

// Shared focus management for full-screen game workspaces.
const useGameDialogFocus = (dialogRef, initialFocusRef, onClose, active = true, stopSpeechOnUnmount = true) => {
  const closeHandlerRef = useRef(onClose);
  closeHandlerRef.current = onClose;
  useEffect(() => {
    if (!active) return undefined;
    ensureGameHoverStyles();
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
    const getFocusable = () => getGameDialogFocusable(dialog);
    (initialFocusRef?.current || getFocusable()[0] || dialog).focus();
    const onKeyDown = event => {
      // Nested selection/victory dialogs own Escape and Tab. Native bubbling
      // reaches this workspace before React's delegated dialog handlers.
      if (event.defaultPrevented) return;
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.target?.closest?.('[role="dialog"]') !== dialog) return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
          return;
        }
        event.preventDefault(); event.stopPropagation(); closeHandlerRef.current?.(); return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (document.activeElement === dialog) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    dialog.addEventListener('keydown', onKeyDown);
    return () => {
      dialog.removeEventListener('keydown', onKeyDown);
      if (stopSpeechOnUnmount) {
        try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
        try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
      }
      if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, [active]);
};

// ── TTS utility for read-aloud accessibility ──
// Thin delegator to window.AlloSpeechPlayer (defined in AlloFlowANTI.txt).
// The player handles: Gemini → Kokoro → browser cascade, mute respect,
// "currently speaking" state for UI feedback, language/rate plumbing, and
// error toasts when every fallback fails. We keep this wrapper so callers
// inside games_source can speakText('foo') without knowing about the player.
//
// When the player hasn't loaded yet (cold boot, before monolith eval) we
// silently no-op rather than crashing — the call sites are user-initiated
// (button clicks) so the next click after boot will work.
var GAME_LANGUAGE_ALIASES = {
  persian: 'farsi',
  farsi: 'farsi',
  dari: 'dari',
  mandarin: 'chinese',
  'chinese (simplified)': 'chinese',
  'chinese (traditional)': 'chinese',
  'spanish (latin america)': 'spanish',
  'spanish (spain)': 'spanish',
  'portuguese (brazil)': 'portuguese',
  'portuguese (portugal)': 'portuguese',
  kiswahili: 'swahili',
  gaeilge: 'irish',
  'ʻōlelo hawaiʻi': 'hawaiian',
  'olelo hawaii': 'hawaiian',
};
var gameLanguageCanonical = function(name) {
  var s = String(name == null ? '' : name).trim().toLowerCase().replace(/\s+/g, ' ');
  if (!s) return '';
  if (GAME_LANGUAGE_ALIASES[s]) return GAME_LANGUAGE_ALIASES[s];
  var base = s.replace(/\s*\([^)]*\)\s*/g, '').trim();
  return GAME_LANGUAGE_ALIASES[base] || base || s;
};
var gameSameLanguage = function(a, b) {
  var na = String(a == null ? '' : a).trim().toLowerCase();
  var nb = String(b == null ? '' : b).trim().toLowerCase();
  if (!na || !nb) return false;
  if (na === nb) return true;
  return gameLanguageCanonical(na) === gameLanguageCanonical(nb);
};
var gameResolveBaseLanguage = function(data, baseLanguageProp) {
  if (typeof baseLanguageProp === 'string' && baseLanguageProp.trim()) return baseLanguageProp.trim();
  if (Array.isArray(data)) {
    for (var i = 0; i < data.length; i++) {
      var d = data[i];
      if (!d || typeof d !== 'object') continue;
      var explicit = d.termLanguage || d.definitionLanguage || d.baseLanguage || d.language;
      if (typeof explicit === 'string' && explicit.trim()) return explicit.trim();
    }
  }
  return 'English';
};
var gameMatchUiLanguage = function(availableLangs, baseLang, uiLang) {
  var raw = typeof uiLang === 'string' ? uiLang.trim() : '';
  if (!raw || !Array.isArray(availableLangs) || availableLangs.length === 0) return '';
  if (gameSameLanguage(raw, baseLang)) return '';
  var lower = raw.toLowerCase();
  for (var i = 0; i < availableLangs.length; i++) {
    if (String(availableLangs[i]).trim().toLowerCase() === lower) return availableLangs[i];
  }
  var canon = gameLanguageCanonical(raw);
  for (var j = 0; j < availableLangs.length; j++) {
    if (gameLanguageCanonical(availableLangs[j]) === canon) return availableLangs[j];
  }
  return '';
};
var gameLanguageLabel = function(t, langName) {
  var name = String(langName == null ? '' : langName).trim();
  if (!name) return '';
  var slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  var key = 'languages.' + slug;
  var translated = typeof t === 'function' ? t(key) : '';
  if (typeof translated === 'string' && translated && translated !== key) return translated;
  return name;
};

var GAME_BCP47_MAP = {
  english: 'en', hebrew: 'he', arabic: 'ar', farsi: 'fa', persian: 'fa', dari: 'prs', pashto: 'ps', urdu: 'ur',
  hindi: 'hi', bengali: 'bn', punjabi: 'pa', tamil: 'ta', telugu: 'te', gujarati: 'gu', marathi: 'mr',
  chinese: 'zh', 'chinese (simplified)': 'zh-Hans', 'chinese (traditional)': 'zh-Hant', mandarin: 'zh',
  japanese: 'ja', korean: 'ko', greek: 'el', amharic: 'am', tigrinya: 'ti',
  hawaiian: 'haw', 'ʻōlelo hawaiʻi': 'haw', irish: 'ga', gaeilge: 'ga',
  swahili: 'sw', kiswahili: 'sw', french: 'fr', spanish: 'es', 'spanish (latin america)': 'es-419',
  portuguese: 'pt', 'portuguese (brazil)': 'pt-BR', 'portuguese (portugal)': 'pt-PT',
  russian: 'ru', ukrainian: 'uk', polish: 'pl', turkish: 'tr', vietnamese: 'vi', thai: 'th',
  quechua: 'qu', nahuatl: 'nah', maori: 'mi', samoan: 'sm', tahitian: 'ty', sanskrit: 'sa', ladino: 'lad',
  yiddish: 'yi', 'haitian creole': 'ht', kreyol: 'ht', 'kreyòl ayisyen': 'ht',
  armenian: 'hy', georgian: 'ka', tibetan: 'bo', noongar: 'nys',
  yoruba: 'yo', 'yorùbá': 'yo', igbo: 'ig', hausa: 'ha', wolof: 'wo', akan: 'ak', twi: 'tw', zulu: 'zu',
  malayalam: 'ml', kannada: 'kn', sinhala: 'si', mongolian: 'mn', romani: 'rom', baybayin: 'tl',
  german: 'de', italian: 'it', somali: 'so', tagalog: 'tl', filipino: 'fil'
};
var gameBcp47 = function(langName) {
  var name = String(langName == null ? '' : langName).trim();
  if (!name) return undefined;
  var lower = name.toLowerCase().replace(/\s+/g, ' ');
  if (GAME_BCP47_MAP[lower]) return GAME_BCP47_MAP[lower];
  var canon = gameLanguageCanonical(name);
  if (GAME_BCP47_MAP[canon]) return GAME_BCP47_MAP[canon];
  try {
    if (typeof window !== 'undefined' && window.AlloFlowLang && typeof window.AlloFlowLang.bcp47 === 'function') {
      var resolved = window.AlloFlowLang.bcp47(name);
      if (resolved) return resolved;
    }
  } catch (_) {}
  return undefined;
};

const speakText = (text, language = '') => {
  if (!text) return;
  const player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
  if (player && typeof player.speak === 'function') {
    if (language) player.speak(String(text), { language });
    else player.speak(String(text));
  }
};

// ── Theme-safe hover surfaces ─────────────────────────────────────────────
// Measured problem (Chromium, .theme-dark .allo-docsuite, real computed
// styles): the generated dark layer in app_styles_source.jsx only ever emits
// selectors for BASE utilities, e.g. `.theme-dark .allo-docsuite .bg-white`.
// Tailwind compiles `hover:bg-slate-50` to `.hover:bg-slate-50:hover`, which
// that selector cannot match, so a hover colour keeps its LIGHT value in dark
// mode. Two consequences, both measured rather than reasoned about:
//
//   * An element that ALSO carries a base bg utility is accidentally safe: the
//     remap sets it `!important`, which beats the non-important hover rule. It
//     simply loses its hover feedback in dark mode.
//   * An element with NO base bg or text utility is exposed. The crossword clue
//     buttons carry only `hover:text-indigo-700`, and on the dark panel that
//     measured **1.85:1**. That is the "crossword looks too dark" report.
//
// Fixed in CSS rather than by branching on the theme in JS. A JS hook reads the
// theme at render time, which is a frame too late on first paint and re-renders
// every game on a theme change for a purely presentational concern. A
// stylesheet is correct before the first paint, costs nothing, and cannot get
// out of step with the theme class.
//
// `allo-ghov-link` deliberately changes no colour at all. An underline reads as
// hover in every theme and in high contrast, and no remap layer can break it.
var GAME_HOVER_STYLE_ID = 'allo-game-hover-styles';
var GAME_HOVER_CSS = [
  '[data-help-key="concept_sort_game"] [data-help-key="concept_sort_deck"] button{min-height:44px;overflow-wrap:anywhere;}',
  '[data-help-key="concept_sort_game"] [data-help-key="concept_sort_bucket"]{overflow-wrap:anywhere;}',
  '[data-help-key="concept_sort_game"] [data-move-here]{min-height:44px;scroll-margin-block:8px;}',
  '[data-help-key="concept_sort_game"] [data-sort-board]{scroll-padding-block:8px;}',
  '[data-help-key="concept_sort_game"] [data-help-key="concept_sort_bucket"] [data-cs-bucket-header] > span{min-width:0;overflow-wrap:anywhere;}',
  '@media (max-width:700px),(max-height:520px){',
  '  [data-help-key="concept_sort_game"] [data-sort-board]{padding:10px;}',
  '  [data-help-key="concept_sort_game"] [data-sort-board] > div:has(> [data-help-key="concept_sort_bucket"]){gap:12px;min-height:0;margin-bottom:12px;}',
  '  [data-help-key="concept_sort_game"] [data-help-key="concept_sort_bucket"]{min-width:min(250px,100%);padding:8px;}',
  '  [data-help-key="concept_sort_game"] [data-cs-bucket-header]{padding:4px 8px;margin-bottom:6px;}',
  '  [data-help-key="concept_sort_game"] [data-cs-bucket-header] + div{min-height:44px;}',
  '  [data-help-key="concept_sort_game"] [data-cs-bucket-header] + div > div:only-child.text-center.italic{padding-block:10px;}',
  '  [data-help-key="concept_sort_game"] [data-help-key="concept_sort_deck"]{padding:8px 10px;}',
  '  [data-help-key="concept_sort_game"] #concept-sort-deck-cards{min-height:0;padding-block:6px;}',
  '  [data-help-key="concept_sort_game"] [data-help-key="concept_sort_deck"] > div > div:first-child{margin-bottom:2px;align-items:center;}',
  '}',
  // The entire card grows for longer words and larger text. Only the worksheet scrolls.
  "@media screen {",
  "[data-scramble-sheet] [data-scramble-actions]>button{min-width:0;min-height:44px;flex:1 1 auto;padding-inline:.5rem;overflow-wrap:anywhere;}",
  "[data-scramble-sheet] input{min-width:0;}",
  "[data-scramble-sheet] [data-scramble-finished]{padding:0;border:none;background:none;}",
  "[data-scramble-sheet] [data-game-review]{margin-block-start:6px;}",
  "@media (max-width:520px),(max-height:500px){[data-scramble-sheet] [data-scramble-decoration]{display:none;}[data-scramble-heading] #word-scramble-title{font-size:1.125rem;line-height:1.25;}[data-scramble-heading]>p{font-size:0.875rem;line-height:1.25;}[data-scramble-sheet]>[data-gm-end]{position:static;flex-wrap:wrap;align-self:end;}[data-scramble-sheet] [data-scramble-heading]{margin-bottom:6px;padding-block:0;}}",
  "@media (max-width:480px){[data-scramble-sheet]{padding:10px;overflow-wrap:anywhere;}}",
  ".glossary-matching-dialog [data-match-heading]{max-block-size:38%;flex:0 0 auto;overflow:auto;overflow-wrap:anywhere;}",
  ".glossary-matching-dialog [data-match-actions]{margin-inline-start:auto;max-inline-size:100%;}",
  ".glossary-matching-dialog [data-match-heading] button{min-inline-size:44px;min-block-size:44px;}",
  ".glossary-matching-dialog [data-match-setup]{display:flex;align-items:center;justify-content:space-between;gap:0.3rem 1rem;flex-wrap:wrap;overflow-wrap:anywhere;}",
  ".glossary-matching-dialog [data-match-setup]>label{max-inline-size:100%;margin:0;}",
  ".glossary-matching-dialog [data-match-setup]>p{margin:0;flex:1 1 12rem;}",
  ".glossary-matching-dialog [data-match-row]{height:auto;min-block-size:6rem;align-items:stretch;}",
  ".glossary-matching-dialog [data-match-row='picture']{min-block-size:10rem;}",
  ".glossary-matching-dialog [data-match-dot]{align-self:center;}",
  ".glossary-matching-dialog [data-match-row] [data-help-key]{min-inline-size:0;height:auto;overflow:visible;overflow-wrap:anywhere;word-break:normal;}",
  ".glossary-matching-dialog [data-match-row] [data-help-key]>span{min-width:0;overflow-wrap:anywhere;}",
  ".glossary-matching-dialog [data-match-footer] button{flex-shrink:1;max-inline-size:75%;white-space:normal;min-block-size:44px;overflow-wrap:anywhere;}",
  ".glossary-matching-dialog [data-match-footer] [role=progressbar]{min-inline-size:0;}",
  ".glossary-matching-dialog [data-match-footer] [data-match-choice]{font-size:.875rem;line-height:1.2;font-weight:700;overflow-wrap:anywhere;max-height:3.6em;overflow:auto;}",
  "@media (max-width:640px){",
  ".glossary-matching-dialog [data-match-heading] #matching-game-title{font-size:1rem;line-height:1.2;}",
  ".glossary-matching-dialog [data-match-row] [data-help-key]{padding:.5rem;}",
  ".glossary-matching-dialog [data-match-actions]>button{padding-inline:8px;}",
  ".glossary-matching-dialog [data-match-row]{min-block-size:5rem;}",
  ".glossary-matching-dialog [data-match-grid] .w-2\\/5{width:44%;}",
  ".glossary-matching-dialog [data-match-grid] .w-3\\/5{width:56%;}",
  ".glossary-matching-dialog [data-match-scroll] [data-game-review]{margin-block-start:10px;}",
  "}",
  "@media (max-height:500px){",
  ".glossary-matching-dialog [data-match-heading]{max-block-size:30%;}",
  ".glossary-matching-dialog [data-match-scroll] [data-match-grid]{padding-block-start:10px;}",
  ".glossary-matching-dialog [data-match-footer]{padding-block:4px;}",
  ".glossary-matching-dialog [data-match-row]{min-block-size:4rem;}",
  "}",
  "}",
  // The board, arrows and dialog actions share the same limited viewport.
  // Let long labels wrap within the board and keep both bars scrollable at zoom.
  '[data-organizer-game="timeline"] [data-sequence-tools], [data-organizer-game="timeline"] [data-sequence-tools] > *, [data-organizer-game="timeline"] [data-sequence-reason-toggle] > span, [data-organizer-recall] button{min-inline-size:0;overflow-wrap:anywhere;}',
  '[data-organizer-game="timeline"] [data-sequence-tools] [data-org-move-pill]{flex-shrink:0;}',
  '[data-organizer-game="timeline"] [data-sequence-tools] [data-org-move-pill] button{min-width:44px;min-height:44px;}',
  '[data-organizer-game="timeline"] [data-sequence-handle]{min-width:44px;}',
  '[data-organizer-game="timeline"] [data-sequence-reason-toggle]{flex-wrap:wrap;}',
  '[data-organizer-game="timeline"] [data-sequence-reason-toggle] > span{flex-shrink:1;}',
  '[data-organizer-game="timeline"] [data-sequence-reason-toggle] > span:first-child{flex:1 1 10rem;}',
  '[data-game-review] [data-review-row] :where(div,p,span), [data-game-review] [data-recall-choice]{overflow-wrap:anywhere;}',
  '[data-game-review] [data-recall-choice][aria-pressed="true"]{box-shadow:inset 0 0 0 2px currentColor;}',
  '[data-game-review] [data-recall-choice]:focus-visible{outline:3px solid currentColor;outline-offset:2px;}',
  '[data-organizer-game="timeline"] > [data-game-header], [data-help-key="concept_sort_game"] > [data-game-header]{max-height:29vh;overflow:auto;overflow-wrap:anywhere;}',
  '[data-organizer-game="timeline"] > [data-org-bank]{max-height:32vh;overflow:auto;overflow-wrap:anywhere;}',
  '[data-organizer-game="timeline"] > [data-org-bank] button{white-space:normal;min-height:44px;}',
  '[data-organizer-game="timeline"] [data-sequence-step-id] > div:last-child{min-width:0;}',
  '@media (max-width:700px),(max-height:520px){',
  '  :is([data-organizer-game="timeline"],[data-help-key="concept_sort_game"]) > [data-game-header]{padding:8px 12px;gap:4px 10px;}',
  '  :is([data-organizer-game="timeline"],[data-help-key="concept_sort_game"]) > [data-game-header] > div{max-width:100%;flex-wrap:wrap;gap:6px;}',
  '  [data-organizer-game="timeline"] [data-org-canvas]{padding:12px;}',
  '  [data-organizer-game="timeline"] [data-sequence-guide]{margin-bottom:12px;gap:5px;}',
  '  [data-organizer-game="timeline"] [data-org-card]{padding:10px;}',
  '  [data-organizer-game="timeline"] > [data-org-bank]{padding:7px 10px;gap:4px 10px;}',
  '  [data-organizer-game="timeline"] > [data-org-bank] > div:last-child{flex:1 1 auto;gap:6px;}',
  '  [data-organizer-game="timeline"] > [data-org-bank] button{flex:1 1 auto;padding:6px 10px;justify-content:center;}',
  '  [data-organizer-game="timeline"] [data-org-canvas] > div:not([data-org-banner]){padding-inline:0;padding-bottom:12px;}',
  '}',
  '@media (max-width:639px){',
  '  [data-organizer-game="timeline"] [data-sequence-step-id] > div:last-child{padding-inline:0;}',
  '  [data-organizer-game="timeline"] [data-sequence-step-id] [data-org-dot]{display:none;}',
  '  [data-organizer-game="timeline"] [data-org-track]{inset-inline-start:12px;}',
  '  [data-organizer-game="timeline"] [data-org-track] + [role="list"] > * + *{margin-top:12px;}',
  '}',
  '@media (max-height:520px){',
  '  :is([data-organizer-game="timeline"],[data-help-key="concept_sort_game"]) > [data-game-header] > div:first-child > p{display:none;}',
  '  [data-organizer-game="timeline"] > [data-game-header] > div:last-child{flex:1 1 260px;justify-content:flex-end;}',
  '  [data-organizer-game="timeline"] > [data-org-bank] > div:last-child{flex:1 1 360px;}',
  '}',
  '.allo-ghov-soft:hover{background-color:#e2e8f0 !important;}',
  '.allo-ghov-tint:hover{background-color:#e0e7ff !important;}',
  '.theme-dark .allo-ghov-soft:hover{background-color:#334155 !important;}',
  '.theme-dark .allo-ghov-tint:hover{background-color:#3730a3 !important;}',
  '.theme-contrast .allo-ghov-soft:hover,.theme-contrast .allo-ghov-tint:hover{background-color:#000000 !important;outline:2px solid #ffff00;outline-offset:-2px;}',
  '.allo-ghov-link:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;}',
  '@media screen {',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .allo-ghov-soft:hover,[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .allo-ghov-tint:hover{background-color:var(--allo-rt-surface-hover) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .allo-ghov-soft:hover,[data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) .allo-ghov-tint:hover{background-color:#000000 !important;color:#ffff00 !important;outline:2px solid #ffff00;outline-offset:-2px;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class]{background-color:var(--allo-rt-surface-muted) !important;background-image:none !important;color:var(--allo-rt-fg) !important;border-bottom:1px solid var(--allo-rt-border) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class] :where(h1,h2,h3,h4,p,span,div,button,svg){color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class] button:hover:not(:disabled){background-color:var(--allo-rt-surface-hover) !important;}',
  '  [data-reading-theme="dark"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class], :is(.theme-dark,html.dark) [data-game-header="true"][class]{background-color:var(--allo-rt-surface-muted,#1e1b4b) !important;background-image:none !important;color:var(--allo-rt-fg,#f8fafc) !important;border-bottom:1px solid var(--allo-rt-border,#475569) !important;}',
  '  [data-reading-theme="dark"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class] :where(h1,h2,h3,h4,p,span,div,button,svg), :is(.theme-dark,html.dark) [data-game-header="true"][class] :where(h1,h2,h3,h4,p,span,div,button,svg){color:var(--allo-rt-fg,#f8fafc) !important;}',
  '  [data-reading-theme="dark"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class] button:hover:not(:disabled), :is(.theme-dark,html.dark) [data-game-header="true"][class] button:hover:not(:disabled){background-color:var(--allo-rt-surface-hover,#312e81) !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [aria-labelledby="definition-detective-title"] > div{color-scheme:dark;background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [aria-labelledby="definition-detective-title"] :where(.bg-indigo-50,.bg-amber-50,.bg-slate-50,.bg-white){background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [aria-labelledby="definition-detective-title"] :where(h1,h2,h3,p,span,li){color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [aria-labelledby="definition-detective-title"] :where(.text-slate-600,.text-slate-700,.text-slate-800,.text-slate-900,.text-indigo-800,.text-indigo-900){color:#e2e8f0 !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [aria-labelledby="definition-detective-title"] [data-help-key="detective_choice"]:not([data-answer-state="correct"]):not([data-answer-state="wrong"]){background-color:#1e293b !important;border-color:#64748b !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"]{color-scheme:dark;background-color:#0f172a !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"] :where([data-help-key="crossword_clues_list"],.bg-white){background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"] .bg-slate-50{background-color:#0f172a !important;border-color:#334155 !important;color:#e2e8f0 !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"] :where(h1,h2,h3,h4,p,span,li,button){color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"] :where(.text-slate-600,.text-slate-700,.text-slate-800){color:#e2e8f0 !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"] .text-indigo-900{color:#c7d2fe !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"] [data-help-key="crossword_controls"] button{background-color:#1e293b !important;border:1px solid #64748b !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"] [data-cw-cell="true"][data-cw-state="idle"]{background-color:#1e293b !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"] [data-cw-cell="true"][data-cw-state="selected"]{background-color:#312e81 !important;color:#fef08a !important;box-shadow:inset 0 0 0 2px #93c5fd !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-fill-gap-game] > div{color-scheme:dark;background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-fill-gap-game] :where(.bg-indigo-50,.bg-amber-50,.bg-white){background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-fill-gap-game] :where(h1,h2,h3,p,span,li){color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-fill-gap-game] :where(.text-slate-600,.text-slate-700,.text-slate-800,.text-slate-900,.text-indigo-800){color:#e2e8f0 !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-fill-gap-game] [data-fill-gap-blank]{border-color:#f8fafc !important;}',
  '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-fill-gap-game] [data-fill-gap-word][data-fg-state="idle"]{background-color:#1e293b !important;border-color:#64748b !important;color:#f8fafc !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class]{background-color:#000000 !important;border-bottom:2px solid #ffff00 !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-game-header="true"][class] button:hover:not(:disabled){background-color:#000000 !important;outline:2px solid #ffff00;outline-offset:-2px;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="detective_choice"][class]:hover:not(:disabled){background-color:var(--allo-rt-surface-hover) !important;border-color:var(--allo-rt-link) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="detective_choice"][data-answer-state="correct"]{background-color:color-mix(in srgb,var(--allo-rt-ok) 18%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-ok) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="detective_choice"][data-answer-state="wrong"]{background-color:color-mix(in srgb,var(--allo-rt-err) 18%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-err) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="detective_choice"][data-answer-state="correct"]{background-color:#000000 !important;border:3px solid #00ff00 !important;color:#00ff00 !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="detective_choice"][data-answer-state="wrong"]{background-color:#000000 !important;border:3px dashed #ff6666 !important;color:#ff6666 !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="idle"]{background-color:var(--allo-rt-surface-raised) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="active-word"]{background-color:color-mix(in srgb,var(--allo-rt-hl) 24%,var(--allo-rt-surface-raised)) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="selected"]{background-color:color-mix(in srgb,var(--allo-rt-hl) 46%,var(--allo-rt-surface-raised)) !important;color:var(--allo-rt-fg) !important;box-shadow:inset 0 0 0 2px var(--allo-rt-focus) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="correct"]{background-color:color-mix(in srgb,var(--allo-rt-ok) 20%,var(--allo-rt-surface-raised)) !important;color:var(--allo-rt-ok) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="error"]{background-color:color-mix(in srgb,var(--allo-rt-err) 24%,var(--allo-rt-surface-raised)) !important;color:var(--allo-rt-err) !important;box-shadow:inset 0 0 0 2px var(--allo-rt-err) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-clue-active="true"][type="button"]{background-color:color-mix(in srgb,var(--allo-rt-hl) 32%,var(--allo-rt-surface-raised)) !important;color:var(--allo-rt-fg) !important;border:1px solid var(--allo-rt-border) !important;border-inline-start:4px solid var(--allo-rt-link) !important;}',
  '  [data-reading-theme="dark"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="active-word"]{background-color:color-mix(in srgb,#818cf8 34%,#2f2f4a) !important;color:#f8fafc !important;}',
  '  [data-reading-theme="dark"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-clue-active="true"][type="button"]{background-color:color-mix(in srgb,#818cf8 28%,#2f2f4a) !important;color:#f8fafc !important;border-inline-start:4px solid #93c5fd !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="active-word"]{background-color:#262600 !important;color:#ffff00 !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="selected"]{background-color:#ffff00 !important;color:#000000 !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="selected"] span{color:#000000 !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="error"]{background-color:#000000 !important;color:#ff6666 !important;box-shadow:inset 0 0 0 2px #ff6666 !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-cell="true"][data-cw-state="correct"]{background-color:#000000 !important;color:#00ff00 !important;box-shadow:inset 0 0 0 2px #00ff00 !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-cw-clue-active="true"][type="button"]{background-color:#262600 !important;border:2px solid #ffff00 !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-fill-gap-word][data-fg-state="idle"]:hover:not(:disabled){background-color:var(--allo-rt-surface-hover) !important;border-color:var(--allo-rt-link) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-fill-gap-word][data-fg-state="correct"]{background-color:color-mix(in srgb,var(--allo-rt-ok) 18%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-ok) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-fill-gap-word][data-fg-state="tried"]{background-color:color-mix(in srgb,var(--allo-rt-err) 18%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-err) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-fill-gap-filled][class]{background-color:color-mix(in srgb,var(--allo-rt-ok) 22%,var(--allo-rt-surface-raised)) !important;color:var(--allo-rt-fg) !important;border-bottom:2px solid var(--allo-rt-ok) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-fill-gap-blank][class]{border-color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-fill-gap-word][data-fg-state="correct"]{background-color:#000000 !important;border:3px solid #00ff00 !important;color:#00ff00 !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-fill-gap-word][data-fg-state="tried"]{background-color:#000000 !important;border:3px dashed #ff6666 !important;color:#ff6666 !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-bingo-cell="marked"][aria-pressed="true"]{background-color:color-mix(in srgb,var(--allo-rt-hl) 32%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-link) !important;color:var(--allo-rt-fg) !important;box-shadow:inset 0 0 0 2px var(--allo-rt-link) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-bingo-cell="free"][class]{background-color:var(--allo-rt-surface-muted) !important;border-color:var(--allo-rt-border) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-bingo-cell="marked"][aria-pressed="true"]{background-color:#262600 !important;border:3px solid #00ff00 !important;color:#ffff00 !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-memory-face="back"][class]{background-color:var(--allo-rt-surface-muted) !important;background-image:none !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-memory-face="back"][class]>div:first-child{background-image:none !important;opacity:0 !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-memory-face="front"][data-memory-state="flipped"]{background-color:var(--allo-rt-surface-raised) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-memory-face="front"][data-memory-state="matched"]{background-color:color-mix(in srgb,var(--allo-rt-ok) 18%,var(--allo-rt-surface-raised)) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-memory-face="front"][data-memory-state="mismatch"]{background-color:color-mix(in srgb,var(--allo-rt-err) 18%,var(--allo-rt-surface-raised)) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme="highContrast"]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-memory-face="back"][class]{background-color:#000000 !important;background-image:none !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="matching_term_item"][class]:hover,[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="matching_def_item"][class]:hover{background-color:var(--allo-rt-surface-hover) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-help-key="matching_term_item"][data-matching-selected="true"]{background-color:color-mix(in srgb,var(--allo-rt-hl) 30%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-link) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-scramble-tile="true"][class]{background-color:var(--allo-rt-surface-raised) !important;border-color:var(--allo-rt-border) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-scramble-tile="true"][class]:hover:not(:disabled){background-color:var(--allo-rt-surface-hover) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-scramble-tile="true"][data-scramble-tile-used="true"]{opacity:0.45;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-scramble-input="true"][data-scramble-feedback="correct"]{background-color:color-mix(in srgb,var(--allo-rt-ok) 18%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-ok) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) [data-scramble-input="true"][data-scramble-feedback="incorrect"]{background-color:color-mix(in srgb,var(--allo-rt-err) 18%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-err) !important;color:var(--allo-rt-fg) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-game-review="true"] [data-review-row="correct"]{background-color:color-mix(in srgb,var(--allo-rt-ok) 16%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-ok) !important;}',
  '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-game-review="true"] [data-review-row="incorrect"]{background-color:color-mix(in srgb,var(--allo-rt-err) 16%,var(--allo-rt-surface-raised)) !important;border-color:var(--allo-rt-err) !important;}',
  "  /* Wave 24C: ConceptSortGame full Reading Theme, Dark & High Contrast parity */",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"]{background-color:var(--allo-rt-bg,#fff1e6) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"] :where([data-cs-score-pill=\"true\"],[data-help-key=\"concept_sort_bucket\"],[data-help-key=\"concept_sort_deck\"],[data-concept-sort-unplayable=\"true\"],[data-cs-add-card=\"true\"],[data-cs-scale-pill=\"true\"],[data-help-key=\"concept_sort_authored_explanation\"],[data-concept-sort-reason-panel],[data-concept-sort-reason-summary]){background-image:none !important;background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"] :where([data-cs-bucket-header=\"true\"],[data-help-key=\"concept_sort_deck\"] .rounded-full:not(button)){background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"] :where(h1,h2,h3,h4,p,span,summary,label){color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"idle\"]{background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"selected\"]{background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"] :where([data-cs-card-state=\"correct\"],[data-cs-card-state=\"locked\"]){background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-ok,#126836) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"wrong\"]{background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:var(--allo-rt-err,#b21f24) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"] :where(button,input:not([type=range]),textarea){background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] button:is([data-help-key=\"concept_sort_check_answers\"],[data-help-key=\"concept_sort_retry_incorrect\"],[data-move-here=\"true\"]):not(:disabled){background-color:var(--allo-rt-link,#1e4ed2) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"]{color-scheme:dark;background-color:#0f172a !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-game-header=\"true\"]{background-image:none !important;background-color:#1e1b4b !important;border-bottom:1px solid #475569 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-game-header=\"true\"] :where(h3,p,span,button){color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-score-pill=\"true\"]{background-color:#312e81 !important;border-color:#a5b4fc !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where([data-help-key=\"concept_sort_bucket\"],[data-concept-sort-unplayable=\"true\"],[data-cs-add-card=\"true\"]){background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-bucket-header=\"true\"]{background-color:#312e81 !important;border-color:#818cf8 !important;color:#e0e7ff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-help-key=\"concept_sort_deck\"]{background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where([data-cs-scale-pill=\"true\"],[data-help-key=\"concept_sort_authored_explanation\"],[data-concept-sort-reason-panel],[data-concept-sort-reason-summary],[data-help-key=\"concept_sort_deck\"] .rounded-full:not(button)){background-color:#1e293b !important;border-color:#64748b !important;color:#e2e8f0 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(h1,h2,h3,h4,p,summary,label){color:#f1f5f9 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(.text-slate-600,.text-slate-700,.text-slate-800){color:#e2e8f0 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(.text-indigo-700,.text-indigo-800,.text-indigo-900){color:#c7d2fe !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(.text-amber-700,.text-amber-800,.text-orange-700){color:#fde68a !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"idle\"]{background-color:#0f172a !important;border-color:#64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"selected\"]{background-color:#312e81 !important;border-color:#fde047 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where([data-cs-card-state=\"correct\"],[data-cs-card-state=\"locked\"]){background-color:#064e3b !important;border-color:#34d399 !important;color:#d1fae5 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"correct\"] .text-green-800{color:#86efac !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"wrong\"]{background-color:#450a0a !important;border-color:#f87171 !important;color:#fecaca !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"wrong\"] .text-red-800{color:#fecaca !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"wrong\"] .bg-indigo-50{background-color:#1e1b4b !important;border-color:#818cf8 !important;color:#e0e7ff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] button{background-color:#1e293b !important;border:1px solid #64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(input:not([type=range]),textarea){background-color:#0b1220 !important;border-color:#64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(input,textarea)::placeholder{color:#94a3b8 !important;opacity:1 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] button:is([data-help-key=\"concept_sort_check_answers\"],[data-help-key=\"concept_sort_retry_incorrect\"],[data-move-here=\"true\"]):not(:disabled){background-color:#4338ca !important;border-color:#a5b4fc !important;color:#ffffff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] button:disabled{border-style:dashed !important;opacity:0.72 !important;color:#cbd5e1 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"]{color-scheme:dark;background-color:#000000 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where([data-game-header=\"true\"],[data-cs-score-pill=\"true\"],[data-help-key=\"concept_sort_bucket\"],[data-cs-bucket-header=\"true\"],[data-help-key=\"concept_sort_deck\"],[data-concept-sort-unplayable=\"true\"],[data-cs-add-card=\"true\"],[data-cs-scale-pill=\"true\"],[data-help-key=\"concept_sort_authored_explanation\"],[data-concept-sort-reason-panel],[data-concept-sort-reason-summary],[data-help-key=\"concept_sort_deck\"] .rounded-full:not(button),[data-cs-card-state=\"idle\"]){background-image:none !important;background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(h1,h2,h3,h4,p,span,summary,div,label){color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"selected\"]{background-color:#ffff00 !important;border:3px solid #ffff00 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"selected\"] :where(p,span){color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where([data-cs-card-state=\"correct\"],[data-cs-card-state=\"locked\"]){background-color:#000000 !important;border:3px solid #00ff00 !important;color:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where([data-cs-card-state=\"correct\"],[data-cs-card-state=\"locked\"]) :where(p,div,span){color:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"wrong\"]{background-color:#000000 !important;border:3px dashed #ff8080 !important;color:#ff8080 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"wrong\"] :where(p,div,span){color:#ff8080 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] [data-cs-card-state=\"wrong\"] .bg-indigo-50{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(button,input:not([type=range]),textarea){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] :where(input,textarea)::placeholder{color:#cbd5e1 !important;opacity:1 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] button:is([data-help-key=\"concept_sort_check_answers\"],[data-help-key=\"concept_sort_retry_incorrect\"],[data-move-here=\"true\"]):not(:disabled){background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-help-key=\"concept_sort_game\"][data-help-key=\"concept_sort_game\"] button:disabled{background-color:#000000 !important;border:2px dashed #94a3b8 !important;color:#cbd5e1 !important;opacity:1 !important;}",
  "  /* Wave 25: Shared DiagramSortTip, GameReviewScreen, SpeakButton & all Organizer/Sort Games (Timeline, Venn, Cause-Effect, T-Chart, ConceptMap/ProblemSolution/Fishbone/Outline, Pipeline, MultiZone/Frayer/STW/StoryMap, SyntaxScramble) */",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) :where([data-diagram-sort-tip],[data-diagram-sort-hint]){background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"]{background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] [data-review-row=\"correct\"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] [data-review-row=\"incorrect\"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] [data-review-row] :where(div,p,span):not([data-review-badge]){color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] [data-review-badge=\"correct\"]{background-color:var(--allo-rt-ok,#126836) !important;color:#ffffff !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] [data-review-badge=\"incorrect\"]{background-color:var(--allo-rt-err,#b21f24) !important;color:#ffffff !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] [data-game-review-footer=\"true\"]{background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] :where(button){background-color:var(--allo-rt-control,#fffaf5) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] button[data-org-primary-btn=\"true\"]{background-color:var(--allo-rt-link,#1e4ed2) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) button[data-speak-btn=\"true\"]{background-color:var(--allo-rt-control,#fffaf5) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-link,#1e4ed2) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) button[data-speak-btn=\"true\"][data-speaking=\"true\"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:var(--allo-rt-err,#b21f24) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game]:not([data-organizer-game=\"multi-zone\"]),[data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-modal=\"true\"]{background-color:var(--allo-rt-bg,#fff1e6) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-canvas=\"true\"]{background-color:var(--allo-rt-bg,#fff1e6) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-dots=\"true\"]{opacity:0 !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] :where([data-org-bank=\"true\"],[data-org-zone=\"true\"],[data-org-subdialog=\"true\"],[data-org-pill=\"true\"],[data-org-banner=\"true\"],[data-org-explain=\"true\"],[data-org-divider=\"true\"],[data-org-move-pill=\"true\"],[data-sequence-reason-panel],[data-sequence-reason-summary],[data-seq-cycle-loop=\"true\"]){background-image:none !important;background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-zone=\"venn\"]{background-image:none !important;background-color:color-mix(in srgb,var(--allo-rt-surface-raised,#fffaf5) 86%,transparent) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-zone-active=\"true\"]{border-color:var(--allo-rt-link,#1e4ed2) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] :where([data-org-zone-header=\"true\"],[data-org-badge=\"true\"],[data-org-track=\"true\"],[data-seq-branch-badge],[data-seq-parallel-badge=\"true\"],[data-seq-fork-badge=\"true\"],[data-seq-merge-badge=\"true\"],[data-seq-next-connector=\"true\"],[data-seq-cycle-connector=\"true\"]){background-image:none !important;background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] :where([data-org-score=\"true\"],[data-org-status-pill=\"true\"]){background-color:var(--allo-rt-control,#fffaf5) !important;border:1px solid var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] :where(h1,h2,h3,h4,p,span,strong,li,div){color:inherit;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] :where(h1,h2,h3,h4,p,strong,li,label){color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-seq-reason-crisis=\"true\"]{background-color:var(--allo-rt-surface-raised,#fffaf5) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:var(--allo-rt-err,#b21f24) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-score=\"true\"] span{color:var(--allo-rt-link,#1e4ed2) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-accent-pill=\"true\"]{background-color:var(--allo-rt-link,#1e4ed2) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-accent-pill=\"true\"] :where(div,span,svg){color:#ffffff !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-card=\"true\"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-card=\"true\"][data-org-state=\"selected\"]{background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] :is([data-org-state=\"correct\"],[data-org-state=\"won\"],[data-org-date=\"true\"]){background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-ok,#126836) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] :is([data-org-state=\"correct\"],[data-org-state=\"won\"]) :where(h3,h4,p,span,li,div):not([data-pb-branch]):not([data-pb-step-num]){color:var(--allo-rt-ok,#126836) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-state=\"incorrect\"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:var(--allo-rt-err,#b21f24) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-state=\"incorrect\"] :where(h3,h4,p,span,li,div):not([data-pb-branch]):not([data-pb-step-num]){color:var(--allo-rt-err,#b21f24) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-complete-status=\"true\"]{color:var(--allo-rt-ok,#126836) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-dot=\"idle\"]{background-color:var(--allo-rt-border,#a85b2f) !important;border-color:var(--allo-rt-bg,#fff1e6) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-org-dot=\"won\"]{background-color:var(--allo-rt-ok,#126836) !important;border-color:var(--allo-rt-bg,#fff1e6) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] :where(button,select,textarea){background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-border,#a85b2f) !important;color:var(--allo-rt-fg,#432714) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] button[data-org-card-btn=\"true\"]{background-color:transparent !important;border:0 !important;color:inherit !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] button[data-org-inline-btn=\"true\"]{background-color:transparent !important;border:0 !important;color:var(--allo-rt-link,#1e4ed2) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] button[data-org-primary-btn=\"true\"]:not(:disabled){background-image:none !important;background-color:var(--allo-rt-link,#1e4ed2) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:#ffffff !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] button[data-org-danger-btn=\"true\"]:not(:disabled){background-image:none !important;background-color:var(--allo-rt-err,#b21f24) !important;border-color:var(--allo-rt-err,#b21f24) !important;color:#ffffff !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] button[data-org-chip=\"placed\"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-link,#1e4ed2) !important;color:var(--allo-rt-link,#1e4ed2) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] button[data-org-chip=\"correct\"]{background-color:var(--allo-rt-control,#fffaf5) !important;border-color:var(--allo-rt-ok,#126836) !important;color:var(--allo-rt-ok,#126836) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-arrow=\"idle\"]{stroke:var(--allo-rt-link,#1e4ed2) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-arrow=\"ok\"]{stroke:var(--allo-rt-ok,#126836) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-arrow=\"err\"]{stroke:var(--allo-rt-err,#b21f24) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-marker=\"idle\"]{fill:var(--allo-rt-link,#1e4ed2) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-marker=\"ok\"]{fill:var(--allo-rt-ok,#126836) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-marker=\"err\"]{fill:var(--allo-rt-err,#b21f24) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-branch=\"done\"],[data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-step-num=\"true\"]{background-color:var(--allo-rt-ok,#126836) !important;color:#ffffff !important;border-color:var(--allo-rt-bg,#fff1e6) !important;}",
  "  [data-reading-theme]:not([data-reading-theme=\"\"]):not([data-reading-theme=\"default\"]):not([data-reading-theme=\"dark\"]):not([data-reading-theme=\"highContrast\"]) [data-organizer-game] [data-pb-branch=\"pending\"]{background-color:var(--allo-rt-surface-muted,#f6dcc9) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#a85b2f) !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) :where([data-diagram-sort-tip],[data-diagram-sort-hint]){background-color:#3b2606 !important;border-color:#f59e0b !important;color:#fef3c7 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-game-review=\"true\"]{color-scheme:dark;background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-game-review=\"true\"] [data-game-header=\"true\"]{background-image:none !important;background-color:#1e1b4b !important;border-bottom:1px solid #475569 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-game-review=\"true\"] [data-review-row=\"correct\"]{background-color:#064e3b !important;border-color:#34d399 !important;color:#d1fae5 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-game-review=\"true\"] [data-review-row=\"incorrect\"]{background-color:#450a0a !important;border-color:#f87171 !important;color:#fecaca !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-game-review=\"true\"] [data-review-row] :where(div,p,span):not([data-review-badge]){color:inherit !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-game-review=\"true\"] [data-game-review-footer=\"true\"]{background-color:#1e293b !important;border-color:#475569 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-game-review=\"true\"] :where(button){background-color:#1e293b !important;border:1px solid #64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-game-review=\"true\"] button[data-org-primary-btn=\"true\"]{background-color:#4338ca !important;border-color:#a5b4fc !important;color:#ffffff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) button[data-speak-btn=\"true\"]{background-color:#1e293b !important;border:1px solid #818cf8 !important;color:#e0e7ff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) button[data-speak-btn=\"true\"][data-speaking=\"true\"]{background-color:#7f1d1d !important;border-color:#fca5a5 !important;color:#fecaca !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game]:not([data-organizer-game=\"multi-zone\"]),:is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-modal=\"true\"]{color-scheme:dark;background-color:#0f172a !important;color:#f8fafc !important;border-color:#475569 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-game-header=\"true\"]{background-image:none !important;background-color:#1e1b4b !important;border-bottom:1px solid #475569 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-game-header=\"true\"] :where(h3,p,span,button,div){color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-score=\"true\"]{background-color:#312e81 !important;border:1px solid #a5b4fc !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-score=\"true\"] span{color:#e0e7ff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-canvas=\"true\"]{background-color:#0f172a !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-dots=\"true\"]{opacity:0 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :where([data-org-bank=\"true\"],[data-org-zone=\"true\"],[data-org-subdialog=\"true\"],[data-org-pill=\"true\"],[data-org-banner=\"true\"],[data-org-explain=\"true\"],[data-org-divider=\"true\"],[data-org-move-pill=\"true\"],[data-sequence-reason-panel],[data-sequence-reason-summary],[data-seq-cycle-loop=\"true\"]){background-image:none !important;background-color:#1e293b !important;border-color:#475569 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :where([data-seq-branch-badge],[data-seq-parallel-badge=\"true\"],[data-seq-fork-badge=\"true\"],[data-seq-merge-badge=\"true\"],[data-seq-next-connector=\"true\"],[data-seq-cycle-connector=\"true\"]){background-image:none !important;background-color:#312e81 !important;border-color:#818cf8 !important;color:#e0e7ff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-zone=\"venn\"]{background-image:none !important;background-color:rgba(30,41,59,0.78) !important;border-color:#818cf8 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-help-key=\"venn_drop_zone_a\"]{border-color:#f472b6 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-help-key=\"venn_drop_zone_b\"]{border-color:#60a5fa !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-zone-active=\"true\"]{border-color:#fde047 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-zone-header=\"true\"]{background-image:none !important;background-color:#312e81 !important;border-color:#818cf8 !important;color:#e0e7ff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-track=\"true\"]{background-color:#475569 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-badge=\"true\"]{background-color:#334155 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-status-pill=\"true\"]{background-color:#1e293b !important;border-color:#fbbf24 !important;color:#fde68a !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-accent-pill=\"true\"]{background-color:#4338ca !important;border:1px solid #a5b4fc !important;color:#ffffff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-accent-pill=\"true\"] :where(div,span,svg){color:#ffffff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :where(h1,h2,h3,h4,p,strong,li,label){color:#f1f5f9 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :where(.text-slate-600,.text-slate-700,.text-slate-800,.text-orange-800,.text-teal-800){color:#e2e8f0 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :where(.text-indigo-600,.text-indigo-700,.text-indigo-900){color:#a5b4fc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :where(.text-amber-700,.text-amber-800){color:#fde68a !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-card=\"true\"]{background-color:#0f172a !important;border-color:#64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-card=\"true\"][data-org-state=\"selected\"]{background-color:#312e81 !important;border-color:#fde047 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :is([data-org-state=\"correct\"],[data-org-state=\"won\"],[data-org-date=\"true\"]){background-color:#064e3b !important;border-color:#34d399 !important;color:#d1fae5 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :is([data-org-state=\"correct\"],[data-org-state=\"won\"]) :where(h3,h4,p,span,li,div):not([data-pb-branch]):not([data-pb-step-num]){color:#d1fae5 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-state=\"incorrect\"]{background-color:#450a0a !important;border-color:#f87171 !important;color:#fecaca !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-state=\"incorrect\"] :where(h3,h4,p,span,li,div):not([data-pb-branch]):not([data-pb-step-num]){color:#fecaca !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-complete-status=\"true\"]{color:#86efac !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-dot=\"idle\"]{background-color:#6366f1 !important;border-color:#0f172a !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-dot=\"won\"]{background-color:#22c55e !important;border-color:#0f172a !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] :where(button,select){background-color:#1e293b !important;border:1px solid #64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] textarea{background-color:#0b1220 !important;border-color:#64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] textarea::placeholder{color:#94a3b8 !important;opacity:1 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-seq-reason-crisis=\"true\"]{background-color:#450a0a !important;border-color:#f87171 !important;color:#fecaca !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-state=\"won\"] [data-sequence-reason-summary]{background-color:#1e293b !important;border-color:#64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-org-state=\"won\"] [data-sequence-reason-summary] span{color:#c7d2fe !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-card-btn=\"true\"]{background-color:transparent !important;border:0 !important;color:inherit !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-inline-btn=\"true\"]{background-color:transparent !important;border:0 !important;color:#93c5fd !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-dest-btn=\"true\"]{background-color:#1e1b4b !important;border-color:#818cf8 !important;color:#e0e7ff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-hint-btn=\"true\"]{background-color:#451a03 !important;border-color:#f59e0b !important;color:#fef3c7 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-primary-btn=\"true\"]:not(:disabled){background-image:none !important;background-color:#4338ca !important;border-color:#a5b4fc !important;color:#ffffff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-danger-btn=\"true\"]:not(:disabled){background-image:none !important;background-color:#991b1b !important;border-color:#fca5a5 !important;color:#ffffff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-chip=\"pool\"]{background-color:#0f172a !important;border-color:#64748b !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-chip=\"placed\"]{background-color:#312e81 !important;border-color:#818cf8 !important;color:#e0e7ff !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button[data-org-chip=\"correct\"]{background-color:#064e3b !important;border-color:#34d399 !important;color:#d1fae5 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] button:disabled{border-style:dashed !important;opacity:0.72 !important;color:#cbd5e1 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-pb-arrow=\"idle\"]{stroke:#a5b4fc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-pb-arrow=\"ok\"]{stroke:#4ade80 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-pb-arrow=\"err\"]{stroke:#f87171 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-pb-marker=\"idle\"]{fill:#a5b4fc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-pb-marker=\"ok\"]{fill:#4ade80 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-pb-marker=\"err\"]{fill:#f87171 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-pb-port=\"idle\"]{background-color:#1e293b !important;border-color:#94a3b8 !important;color:#f8fafc !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) [data-organizer-game][data-organizer-game] [data-pb-grip=\"true\"]{color:#cbd5e1 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) :where([data-diagram-sort-tip],[data-diagram-sort-hint]){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"],:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] :where([data-game-header=\"true\"],[data-game-review-footer=\"true\"]){background-image:none !important;background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] :where(button){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"] button[data-org-primary-btn=\"true\"]{background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) button[data-speak-btn=\"true\"]{background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) button[data-speak-btn=\"true\"][data-speaking=\"true\"]{background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game]:not([data-organizer-game=\"multi-zone\"]),:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-modal=\"true\"]{color-scheme:dark;background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-canvas=\"true\"]{background-color:#000000 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-dots=\"true\"]{opacity:0 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] :where([data-game-header=\"true\"],[data-org-score=\"true\"],[data-org-bank=\"true\"],[data-org-zone=\"true\"],[data-org-zone-header=\"true\"],[data-org-subdialog=\"true\"],[data-org-pill=\"true\"],[data-org-accent-pill=\"true\"],[data-org-status-pill=\"true\"],[data-org-banner=\"true\"],[data-org-explain=\"true\"],[data-org-divider=\"true\"],[data-org-move-pill=\"true\"],[data-org-badge=\"true\"],[data-org-card=\"true\"],[data-sequence-reason-panel],[data-sequence-reason-summary],[data-seq-branch-badge],[data-seq-parallel-badge=\"true\"],[data-seq-fork-badge=\"true\"],[data-seq-merge-badge=\"true\"],[data-seq-next-connector=\"true\"],[data-seq-cycle-connector=\"true\"],[data-seq-cycle-loop=\"true\"]){background-image:none !important;background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-zone=\"venn\"]{background-image:none !important;background-color:rgba(0,0,0,0.84) !important;border:3px solid #ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-help-key=\"venn_drop_zone_b\"]{border-style:dashed !important;border-color:#00ffff !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-zone-active=\"true\"]{border-color:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-track=\"true\"]{background-color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] :where(h1,h2,h3,h4,p,span,strong,li,div,svg,label){color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"][data-game-review=\"true\"] [data-review-row=\"correct\"]{background-color:#000000 !important;border:2px solid #00ff00 !important;color:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"][data-game-review=\"true\"] [data-review-row=\"incorrect\"]{background-color:#000000 !important;border:2px dashed #ff8080 !important;color:#ff8080 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"][data-game-review=\"true\"] [data-review-row] :where(div,p,span):not([data-review-badge]){color:inherit !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"][data-game-review=\"true\"] [data-review-badge=\"correct\"]{background-color:#00ff00 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-game-review=\"true\"][data-game-review=\"true\"] [data-review-badge=\"incorrect\"]{background-color:#ff8080 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-card=\"true\"][data-org-state=\"selected\"]{background-color:#ffff00 !important;border:3px solid #ffff00 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-card=\"true\"][data-org-state=\"selected\"] :where(h4,p,span,li,div,button,svg){color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] :is([data-org-state=\"correct\"],[data-org-state=\"won\"],[data-org-date=\"true\"]){background-color:#000000 !important;border:3px solid #00ff00 !important;color:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] :is([data-org-state=\"correct\"],[data-org-state=\"won\"]) :where(h3,h4,p,span,li,div,svg):not([data-pb-branch]):not([data-pb-step-num]){color:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-state=\"incorrect\"]{background-color:#000000 !important;border:3px dashed #ff8080 !important;color:#ff8080 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-state=\"incorrect\"] :where(h3,h4,p,span,li,div,svg):not([data-pb-branch]):not([data-pb-step-num]){color:#ff8080 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-complete-status=\"true\"]{color:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-dot=\"idle\"]{background-color:#ffff00 !important;border-color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-dot=\"won\"]{background-color:#00ff00 !important;border-color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] :where(button,select,textarea){background-color:#000000 !important;border:2px solid #ffff00 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] textarea::placeholder{color:#cbd5e1 !important;opacity:1 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-seq-reason-crisis=\"true\"]{background-color:#000000 !important;border:2px dashed #ff8080 !important;color:#ff8080 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-card=\"true\"][data-org-state=\"selected\"] :where(button[data-sequence-reason-toggle],[data-seq-branch-badge],[data-seq-parallel-badge=\"true\"],[data-seq-fork-badge=\"true\"],[data-seq-merge-badge=\"true\"],[data-sequence-reason-summary]),:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-org-card=\"true\"][data-org-state=\"selected\"] :where(button[data-sequence-reason-toggle],[data-seq-branch-badge],[data-seq-parallel-badge=\"true\"],[data-seq-fork-badge=\"true\"],[data-seq-merge-badge=\"true\"],[data-sequence-reason-summary]) :where(span,p){color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] button[data-org-card-btn=\"true\"]{background-color:transparent !important;border:0 !important;color:inherit !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] button[data-org-inline-btn=\"true\"]{background-color:transparent !important;border:0 !important;color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] button[data-org-primary-btn=\"true\"]:not(:disabled){background-image:none !important;background-color:#ffff00 !important;border:2px solid #ffff00 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] button[data-org-primary-btn=\"true\"]:not(:disabled) :where(span,svg){color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] button[data-org-danger-btn=\"true\"]:not(:disabled){background-image:none !important;background-color:#ff8080 !important;border:2px solid #ff8080 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] button[data-org-chip=\"placed\"]{background-color:#000000 !important;border:2px solid #00ffff !important;color:#00ffff !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] button[data-org-chip=\"correct\"]{background-color:#000000 !important;border:2px solid #00ff00 !important;color:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] button:disabled{background-color:#000000 !important;border:2px dashed #94a3b8 !important;color:#cbd5e1 !important;opacity:1 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-arrow=\"idle\"]{stroke:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-arrow=\"ok\"]{stroke:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-arrow=\"err\"]{stroke:#ff8080 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-marker=\"idle\"]{fill:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-marker=\"ok\"]{fill:#00ff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-marker=\"err\"]{fill:#ff8080 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-port]{background-color:#000000 !important;border-color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-port=\"active\"],:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-port=\"connected\"]{background-color:#ffff00 !important;border-color:#ffff00 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-port=\"active\"] svg{color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-branch=\"pending\"]{background-color:#ffff00 !important;border-color:#000000 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-branch=\"pending\"] svg{color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-branch=\"done\"],:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-step-num=\"true\"]{background-color:#00ff00 !important;border-color:#000000 !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-organizer-game][data-organizer-game] [data-pb-branch=\"done\"] svg{color:#000000 !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) :where([data-game-review=\"true\"],[data-organizer-game],[data-help-key=\"concept_sort_game\"]) button:is(:disabled,[aria-disabled=\"true\"]){background-color:#1e293b !important;color:#cbd5e1 !important;border:2px dashed #64748b !important;opacity:1 !important;cursor:not-allowed !important;}",
  "  :is(.theme-dark,html.dark,[data-reading-theme=\"dark\"]) :where([data-game-review=\"true\"],[data-organizer-game],[data-help-key=\"concept_sort_game\"]) button:is(:disabled,[aria-disabled=\"true\"]) *{color:#cbd5e1 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) :where([data-game-review=\"true\"],[data-organizer-game],[data-help-key=\"concept_sort_game\"]) button:is(:disabled,[aria-disabled=\"true\"]),:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) :where([data-game-review=\"true\"],[data-organizer-game],[data-help-key=\"concept_sort_game\"]) button:is(:disabled,[aria-disabled=\"true\"]):hover{background-color:#000000 !important;background-image:none !important;color:#e2e8f0 !important;border:2px dashed #94a3b8 !important;opacity:1 !important;cursor:not-allowed !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) :where([data-game-review=\"true\"],[data-organizer-game],[data-help-key=\"concept_sort_game\"]) button:is(:disabled,[aria-disabled=\"true\"]) *,:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) :where([data-game-review=\"true\"],[data-organizer-game],[data-help-key=\"concept_sort_game\"]) button:is(:disabled,[aria-disabled=\"true\"]):hover *{color:#e2e8f0 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) :where([data-game-review=\"true\"],[data-organizer-game],[data-help-key=\"concept_sort_game\"]) button:hover:not(:disabled):not([aria-disabled=\"true\"]):not([data-org-card-btn=\"true\"]){background-color:#00ff00 !important;background-image:none !important;color:#000000 !important;}",
  "  :is(.theme-contrast,[data-reading-theme=\"highContrast\"]) :where([data-game-review=\"true\"],[data-organizer-game],[data-help-key=\"concept_sort_game\"]) button:hover:not(:disabled):not([aria-disabled=\"true\"]):not([data-org-card-btn=\"true\"]) *{color:#000000 !important;}",
  '}',
  // At phone widths two 500px circles used to coincide. Stack the lobes
  // vertically and reserve the intersection for the shared cards only.
  `@media (max-width:819px), (max-height:580px) {
    [data-organizer-game="venn"] [data-org-canvas] { min-height:0; justify-content:flex-start; }
    [data-organizer-game="venn"] [data-org-canvas] > [role="presentation"] { position:fixed; }
    [data-organizer-game="venn"] [data-org-subdialog] { max-height:calc(100dvh - 2rem); overflow:auto; overflow-wrap:anywhere; }
    [data-venn-labels] { display:none; }
    [data-venn-board] {
      display:grid; grid-template:repeat(3,minmax(0,1fr)) / minmax(0,1fr); align-items:stretch;
      width:min(96%,34rem); flex:1 0 18rem; max-height:35rem; margin:auto; padding-block:.375rem;
      transform:none; isolation:isolate;
    }
    [data-venn-board] > [data-org-zone] {
      grid-column:1; position:relative; inset:auto; width:auto; height:auto; max-width:none; max-height:none;
      min-height:0; aspect-ratio:auto; padding:0; align-items:center; border-radius:48% / 28%; transform:none;
    }
    [data-venn-board] > [data-help-key="venn_drop_zone_a"] { grid-row:1/3; justify-content:flex-start; }
    [data-venn-board] > [data-help-key="venn_drop_zone_b"] { grid-row:2/4; justify-content:flex-end; }
    [data-venn-board] > [data-help-key="venn_drop_zone_shared"] { grid-row:2; padding:.375rem 8%; }
    [data-venn-board] [data-org-zone] > div {
      flex:none; width:84%; height:50%; min-height:0; align-content:safe center;
      gap:.375rem; padding:.375rem; overflow:auto; overflow-wrap:anywhere;
    }
    [data-venn-board] [data-help-key="venn_drop_zone_shared"] > div { width:100%; height:auto; flex:0 1 auto; }
    [data-venn-board] [data-org-zone-header] {
      display:block; max-width:100%; margin:0; flex:none; text-align:center; line-height:1.25;
      text-transform:uppercase; font-size:.8125rem; font-weight:800; overflow-wrap:anywhere;
    }
    [data-venn-board] [data-org-zone] > div > [data-org-zone-header] { flex-basis:100%; border-radius:1rem; }
    [data-venn-board] [data-venn-item-id] { max-width:100%; font-size:.875rem; padding-inline:.5rem; }
    [data-organizer-game="venn"] [data-org-bank] { flex:none; display:flex; flex-direction:column; height:clamp(9rem,25dvh,14rem); padding:.625rem; }
    [data-organizer-game="venn"] [data-org-bank] > div:last-child { flex:1; align-content:flex-start; height:auto; padding:.25rem; gap:.5rem; }
    [data-organizer-game="venn"] [data-org-bank] [data-org-card] { min-width:0; max-width:100%; overflow-wrap:anywhere; }
    [data-organizer-game="venn"] [data-org-card-btn] { min-width:0; padding-inline:.5rem; }
  }
  @media (max-height:580px) {
    [data-organizer-game="venn"] [data-game-header] { flex:none; max-height:30dvh; overflow:auto; padding:.5rem; gap:.375rem; }
    [data-organizer-game="venn"] #venn-game-title { font-size:.875rem; }
    [data-organizer-game="venn"] [data-game-header] > div { gap:.25rem; }
    [data-organizer-game="venn"] [data-org-bank] { height:clamp(7.5rem,34dvh,10rem); }
  }
  @media (min-width:540px) and (max-height:580px) {
    [data-venn-board] { grid-template:minmax(0,1fr) / repeat(3,minmax(0,1fr)); width:min(96%,52rem); flex-basis:9rem; max-height:20rem; }
    [data-venn-board] > [data-org-zone] { border-radius:28% / 48%; justify-content:center; }
    [data-venn-board] > [data-help-key="venn_drop_zone_a"] { grid-area:1/1/2/3; align-items:flex-start; }
    [data-venn-board] > [data-help-key="venn_drop_zone_b"] { grid-area:1/2/2/4; align-items:flex-end; }
    [data-venn-board] > [data-help-key="venn_drop_zone_shared"] { grid-area:1/2/2/3; padding:.25rem .5rem; }
    [data-venn-board] [data-org-zone] > div { width:50%; height:86%; padding-inline:.75rem; }
    [data-venn-board] [data-help-key="venn_drop_zone_shared"] > div { width:100%; height:auto; padding:.375rem; }
  }`,
  '[data-gm-end="4"]{inset-inline-end:1rem;}',
  '[data-gm-end-neg="2"]{inset-inline-end:-0.5rem;}',
  '[data-gm-rounded-s="md"]{border-start-start-radius:0.375rem;border-end-start-radius:0.375rem;}',
  '[role="dialog"] :where(button,a,summary,[role="button"],input,select,textarea,label){touch-action:manipulation;}',
  '@media (forced-colors: active){[role="dialog"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important;}}',
  '@media (prefers-reduced-motion: reduce){[role="dialog"],[role="dialog"] *{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important;scroll-behavior:auto !important;}}'
].join('\n');
var ensureGameHoverStyles = function() {
  try {
    if (typeof document === 'undefined' || !document.head) return;
    var existing = document.getElementById(GAME_HOVER_STYLE_ID);
    if (existing) {
      if (existing.textContent !== GAME_HOVER_CSS) existing.textContent = GAME_HOVER_CSS;
      return;
    }
    var el = document.createElement('style');
    el.id = GAME_HOVER_STYLE_ID;
    el.textContent = GAME_HOVER_CSS;
    document.head.appendChild(el);
  } catch (_e) { /* no document: SSR smoke harness */ }
};

// ── Theme toggle for game headers ──
const GameThemeToggle = ({ showReadingSettings = true, variant = 'header' } = {}) => {
  let isDark = false, isContrast = false;
  try { isDark = !!document.querySelector('.theme-dark'); isContrast = !!document.querySelector('.theme-contrast'); } catch(e) {}
  const canOpenReading = showReadingSettings && typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function';
  const rawRsLabel = (typeof window !== 'undefined' && typeof window.__alloT === 'function') ? window.__alloT('settings.reading_settings') : '';
  const rsLabel = rawRsLabel && rawRsLabel !== 'settings.reading_settings' ? rawRsLabel : 'Reading settings';
  const isSurface = variant === 'surface';
  const btnCls = isSurface
    ? 'min-w-11 min-h-11 px-2.5 py-2 rounded-full transition-colors flex items-center justify-center gap-1 text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2'
    : 'min-w-11 min-h-11 p-2 hover:bg-white/20 rounded-full transition-colors flex items-center justify-center gap-1 text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-700';
  return (
    <>
      {canOpenReading && (
        <button
          type="button"
          data-game-reading-settings="true"
          onClick={(e) => { if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(e.currentTarget); }}
          className={isSurface ? btnCls : 'min-w-11 min-h-11 px-2.5 py-2 hover:bg-white/20 rounded-full transition-colors flex items-center justify-center gap-1 text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-700'}
          aria-label={rsLabel}
          title={rsLabel}
        >
          <span aria-hidden="true" className="text-xs font-black tracking-tight">Aa</span>
        </button>
      )}
      <button
        onClick={() => { if (typeof window.AlloToggleTheme === 'function') window.AlloToggleTheme(); }}
        className={btnCls}
        aria-label={(typeof window !== 'undefined' && window.__alloT) ? window.__alloT("a11y.toggle_theme_full") : _alloW2DT("games.ui.toggle_theme", "Toggle theme")}
        title={isContrast ? _alloW2DT("games.ui.high_contrast", "High Contrast") : isDark ? _alloW2DT("games.ui.dark_mode", "Dark Mode") : _alloW2DT("games.ui.light_mode", "Light Mode")}
        type="button"
      >
        <span aria-hidden="true">{isContrast ? '\uD83D\uDC41' : isDark ? '\uD83C\uDF19' : '\u2600\uFE0F'}</span>
        <span className="text-xs font-bold">{isContrast ? _alloW2DT("games.ui.hi_con", "Hi-Con") : isDark ? _alloW2DT("games.ui.dark", "Dark") : _alloW2DT("games.ui.light", "Light")}</span>
      </button>
    </>
  );
};

const SpeakButton = ({ text, size = 13, className = "", language = "" }) => {
  const { t } = useContext(LanguageContext);
  // Visual playing-state: this specific instance shows "Stop" when the player
  // is currently speaking THIS button's text. Match by text rather than by
  // session id so the button works even if the parent doesn't pass an id.
  // Multiple SpeakButtons rendering the same text will all flip — that's fine
  // (rare in practice and the behaviour is intuitive).
  const [isThisPlaying, setIsThisPlaying] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const handler = (e) => {
      const speaking = !!(e.detail && e.detail.isPlaying && e.detail.currentText === String(text || ''));
      setIsThisPlaying(speaking);
    };
    window.addEventListener('allo-speech-state', handler);
    // Initial sync: state event only fires on change, so check current state on mount
    const player = window.AlloSpeechPlayer;
    if (player && player.isPlaying() && player.getCurrentText() === String(text || '')) {
      setIsThisPlaying(true);
    }
    return () => window.removeEventListener('allo-speech-state', handler);
  }, [text]);
  const handleClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const player = typeof window !== 'undefined' ? window.AlloSpeechPlayer : null;
    if (!player) return;
    if (isThisPlaying) {
      player.stop();
    } else {
      player.speak(String(text), language ? { language, userInitiated: true } : { userInitiated: true });
    }
  };
  // Falls back to the English template when the locale string is missing so
  // screen-reader users on packs that haven't translated this key still get
  // intelligible speech (just in English) instead of the bare key name.
  const readAriaTemplate = t('a11y.read_aloud_with_text', { text: text || '' }) || `Read aloud: ${text || ''}`;
  const stopAria = t('a11y.stop_reading') || 'Stop reading';
  const ariaLabel = isThisPlaying ? stopAria : readAriaTemplate;
  const title = isThisPlaying ? stopAria : (t('a11y.read_aloud') || 'Read aloud');
  return (
    <button
      onClick={handleClick}
      data-speak-btn="true"
      data-speaking={isThisPlaying ? 'true' : 'false'}
      className={`inline-flex items-center justify-center w-11 h-11 rounded-full shrink-0 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors ${isThisPlaying ? 'bg-rose-100 hover:bg-rose-200 text-rose-700 motion-safe:animate-pulse' : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-700'} ${className}`}
      aria-label={ariaLabel}
      aria-pressed={isThisPlaying}
      title={title}
      type="button"
    >
      {isThisPlaying ? <StopCircle size={size} aria-hidden="true" /> : <Volume2 size={size} aria-hidden="true" />}
    </button>
  );
};

// ── Post-game review screen ──
const gameMessage = (t, key, fallback) => { const value = t(key); return value && value !== key ? value : fallback; };

// "Aa" reading settings (font, size, spacing) for game headers. Rendered only once
// the host publishes them; the panel opens inside the game's dialog.
const GameReadingSettingsButton = ({ className = '' }) => {
  const { t } = useContext(LanguageContext);
  const handleRef = useRef(null);
  useEffect(() => () => { handleRef.current?.close(false); }, []);
  const lib = typeof window !== 'undefined' ? window.AlloModules?.UIFontLibrary : null;
  if (!lib || typeof lib.readingSettingsAvailable !== 'function' || !lib.readingSettingsAvailable()) return null;
  const label = gameMessage(t, 'reading_settings.title', 'Reading settings');
  return (
    <button type="button" aria-haspopup="dialog" aria-label={label} title={label} data-reading-settings-button="true"
      onClick={(event) => { handleRef.current = lib.openReadingSettings({ opener: event.currentTarget, t }); }}
      className={`min-w-11 min-h-11 px-2 inline-flex items-center justify-center rounded-full text-base font-bold leading-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 ${className}`}>
      <span aria-hidden="true">Aa</span>
    </button>
  );
};

// A short, optional retrieval question. Use only learner-visible text and
// the same relationships the game checks. Nothing here changes a score,
// starts a request, or records another completion.
const recallText = (t, key, fallback, values = {}) =>
  gameMessage(t, key, fallback).replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
const recallKey = label => String(label ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
const recallChoices = (a, b) => Math.random() < 0.5 ? [a, b] : [b, a];

function sortRecall(t, items, groups, misses) {
  const groupOf = id => String(groups.find(group => group.id === id)?.label ?? '').trim();
  // An image or a different card may disambiguate duplicate words in play.
  // A text-only question cannot rely on either.
  const names = new Map();
  for (const item of items) {
    const key = recallKey(item.content);
    names.set(key, (names.get(key) || 0) + 1);
  }
  const earlier = new Map((misses || []).map(m => [m.itemId, m.placedCategoryId]));
  const usable = it => recallKey(it.content) && names.get(recallKey(it.content)) === 1 && groupOf(it.categoryId);
  const card = items.find(it => earlier.has(it.id) && usable(it)) || items.find(usable);
  if (!card) return null;
  const answer = groupOf(card.categoryId);
  const other = id => groupOf(id) && recallKey(groupOf(id)) !== recallKey(answer);
  const previous = earlier.get(card.id);
  const distractor = groupOf(other(previous) ? previous : groups.find(g => other(g.id))?.id);
  if (!distractor) return null;
  return {
    question: recallText(t, 'games.progress.sort_question', 'Which group fits “{item}”?', { item: card.content }),
    choices: recallChoices(answer, distractor), answer,
    clue: gameMessage(t, 'games.progress.sort_clue', 'Think of one feature the group shares. Does this example have it?'),
    extend: recallText(t, 'games.progress.sort_extend', 'Say, draw or point to another example of “{group}”. What do the two examples share?', { group: answer }),
  };
}

function sequenceRecall(t, items, graph, missedIndex) {
  const byIndex = items.slice().sort((a, b) => a.originalIndex - b.originalIndex);
  const names = byIndex.map(it => String(it.event ?? '').trim());
  const keys = names.map(recallKey);
  const usable = index => keys[index] && keys.indexOf(keys[index]) === keys.lastIndexOf(keys[index]);
  const priority = byIndex.map(it => it.originalIndex).filter(usable);
  if (priority.length < 2) return null;
  const focus = priority.includes(missedIndex) ? missedIndex : priority[0];
  if (graph.structureType === 'cycle') {
    const stages = graph.cycleStages;
    const stage = stages.findIndex(s => s.has(focus));
    if (stage < 0 || stages.length < 3) return null;
    const following = stages[(stage + 1) % stages.length];
    const answer = names[priority.find(i => following.has(i))];
    const distractor = names[priority.find(i => !following.has(i) && !stages[stage].has(i))];
    if (!answer || !distractor) return null;
    return {
      question: recallText(t, 'games.progress.cycle_question', 'Which step belongs to the next stage after “{step}”?', { step: names[focus] }),
      choices: recallChoices(answer, distractor), answer,
      clue: gameMessage(t, 'games.progress.cycle_clue', 'Trace the cycle in the same direction. The last stage leads back to the first.'),
      extend: gameMessage(t, 'games.progress.cycle_extend', 'Start somewhere else. Say or draw the steps until you get back to your starting point.'),
    };
  }
  // Partial orders are not lists. Neither peer in a parallel pair has to go first.
  const branch = graph.structureType === 'branching';
  const before = (a, b) => branch ? graph.ancestors[b].has(a) : a < b;
  const others = priority.filter(i => i !== focus);
  const peer = branch ? others.find(i => !before(i, focus) && !before(focus, i)) : undefined;
  const other = peer ?? others.find(i => Math.abs(i - focus) === 1) ?? others[0];
  const choices = recallChoices(names[focus], names[other]);
  const either = gameMessage(t, 'games.progress.either', 'Either order works');
  if (branch) {
    if (choices.some(choice => recallKey(choice) === recallKey(either))) return null;
    choices.push(either);
  }
  return {
    question: gameMessage(t, 'games.progress.order_question', 'Which of these two steps needs to come first?'),
    choices, answer: peer != null ? either : names[before(focus, other) ? focus : other],
    clue: branch
      ? gameMessage(t, 'games.progress.branch_clue', 'Does one step depend on the other, or can the two paths run separately?')
      : gameMessage(t, 'games.progress.order_clue', 'Picture what needs to be ready before each step. Try again.'),
    extend: peer != null
      ? gameMessage(t, 'games.progress.branch_extend', 'Show both paths. Explain why swapping these steps still works.')
      : gameMessage(t, 'games.progress.order_extend', 'Say, draw or point to a clue that explains the order. What would change if you swapped the steps?'),
  };
}

function OrganizerRecall({ challenge, onBack, t }) {
  const [picked, setPicked] = useState(null);
  const heading = useRef(null);
  const feedback = useRef(null);
  const id = React.useId();
  const solved = picked === challenge.answer;
  const message = solved ? challenge.extend : picked != null ? challenge.clue : '';
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    if (message) feedback.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [message]);
  return (
    <section data-game-review="true" data-organizer-recall aria-labelledby={id} className="max-w-2xl mx-auto rounded-2xl border-2 border-indigo-200 bg-white text-slate-900 overflow-hidden shadow-sm">
      <div data-game-header="true" className="p-4 bg-indigo-700 text-white">
        <p id={id + '-intro'} className="text-sm font-semibold">{gameMessage(t, 'games.progress.unscored', 'Practice · no points')}</p>
        <div className="flex items-center gap-2">
          <h3 id={id} ref={heading} tabIndex={-1} aria-describedby={id + '-intro'} className="flex-1 min-w-0 text-lg font-bold break-words">{challenge.question}</h3>
          <SpeakButton text={[challenge.question, ...challenge.choices].join(' ')} />
        </div>
      </div>
      <div role="group" aria-labelledby={id} className="p-4 space-y-2">
        {challenge.choices.map((choice, i) => (
          <button key={i} type="button" data-recall-choice aria-pressed={picked === choice} aria-disabled={solved}
            onClick={() => { if (!solved) setPicked(choice); }}
            className={`w-full min-h-11 px-4 py-3 rounded-xl border-2 font-semibold text-start break-words focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${picked === choice ? 'border-indigo-600 bg-indigo-50 text-indigo-950' : 'border-slate-300 hover:bg-slate-50'}`}>
            {picked === choice && <span aria-hidden="true">{solved ? '✓ ' : '↺ '}</span>}<bdi>{choice}</bdi>
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 px-4 pb-3">
        <div ref={feedback} data-recall-feedback role="status" aria-atomic="true" className="flex-1 min-w-0 break-words">
          {message && <><strong>{solved ? gameMessage(t, 'common.correct', 'Correct') : gameMessage(t, 'games.progress.retry', 'Try again')}</strong> · {message}</>}
        </div>
        {message && <SpeakButton text={message} />}
      </div>
      <div data-game-review-footer="true" className="p-3 text-center border-t border-slate-200">
        <button type="button" data-recall-back onClick={onBack} className="min-h-11 rounded-full px-5 py-2 text-sm font-bold bg-indigo-700 text-white focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600">
          {gameMessage(t, 'games.progress.back', 'Back to review')}
        </button>
      </div>
    </section>
  );
}

const GameReviewScreen = ({ score, title, items, onPlayAgain, onClose, t, onPractice, practiceCount = 0, playAgainLabel, focusOnMount = false, progress, onRecall, vocabulary }) => { if (typeof t === 'function') _alloW2DTFn = t;
  const reviewTitleId = React.useId();
  const reviewTitleRef = useRef(null);
  useEffect(() => {
    if (!focusOnMount) return;
    const title = reviewTitleRef.current;
    if (title?.closest('[data-organizer-game="timeline"], [data-help-key="concept_sort_game"], [data-scramble-sheet]')) {
      // The board can be much taller than the viewport. Centering the title
      // alone leaves the questions and actions below the visible area.
      title.focus({ preventScroll: true });
      title.closest('[data-game-review]')?.scrollIntoView?.({ block: 'start', inline: 'nearest' });
    } else title?.focus();
  }, [focusOnMount]);
  const correct = items.filter(i => i.status === 'correct').length;
  const total = items.length;
  const example = progress?.example === true;
  const first = progress?.firstCheck;
  const compare = first && (example || progress.attempts > 1);
  const practiceButton = onPractice && practiceCount > 0 && <button type="button" data-game-review-practice onClick={onPractice} className="min-h-11 px-5 py-2 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 focus:ring-2 focus:ring-amber-600 focus:ring-offset-2">{gameMessage(t, 'games.review.practice_words', 'Practice these words')} ({practiceCount})</button>;
  const chip = 'bg-slate-950/35 px-3 py-1 rounded-full text-sm font-bold text-white border border-white/30';
  return (
    <div role="region" aria-labelledby={reviewTitleId} data-game-review="true" className={`mt-4 bg-white rounded-2xl border-2 border-indigo-100 shadow-lg overflow-hidden${useReducedMotion() ? '' : ' animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-2 duration-300'}`}>
      <div data-game-header="true" className="bg-gradient-to-r from-indigo-700 to-purple-700 p-4 text-white text-center">
        <h3 ref={reviewTitleRef} tabIndex={-1} id={reviewTitleId} aria-describedby={reviewTitleId + '-summary'} className="text-xl font-black">{title || _alloW2DT("games.ui.review", "Review")}</h3>
        <div id={reviewTitleId + '-summary'} className="flex flex-wrap items-center justify-center gap-3 mt-2">
          {vocabulary && <>
            {vocabulary.checks > 1 && <span data-review-first className={chip}>
              {gameMessage(t, 'games.progress.first', 'First check')} <bdi dir="ltr">{vocabulary.firstCorrect}/{vocabulary.total}</bdi>
            </span>}
            {vocabulary.firstIndependent < vocabulary.firstCorrect && <span data-vocabulary-independent className={chip}>
              {gameMessage(t, 'games.progress.independent', 'First try without help')} <bdi dir="ltr">{vocabulary.firstIndependent}/{vocabulary.total}</bdi>
            </span>}
            <span data-vocabulary-total className={chip}>
              {gameMessage(t, 'games.progress.whole_set', 'Whole set')} · <bdi dir="ltr">{vocabulary.correct}/{vocabulary.total}</bdi> {gameMessage(t, 'common.correct', 'correct')}
            </span>
            {vocabulary.attempted < vocabulary.total && <span data-vocabulary-left className={chip}>
              {gameMessage(t, 'games.progress.left_to_try', 'Still to try')} · {vocabulary.total - vocabulary.attempted}
            </span>}
            <span data-org-score="true" className={chip}>{vocabulary.points} {_alloW2DT("games.ui.pts", "pts")}</span>
          </>}
          {!progress && !vocabulary && <span data-org-score="true" className={chip}>{score} {_alloW2DT("games.ui.pts", "pts")}</span>}
          {compare && <span data-org-score="true" data-review-first className={chip}>
            {gameMessage(t, 'games.progress.first', 'First check')} <bdi dir="ltr">{first.correct}/{first.total}</bdi>
          </span>}
          {example ? <span data-org-score="true" data-review-example className={chip}>
            {gameMessage(t, 'games.progress.example', 'Example order · no points')}
          </span> : <>
            {(!vocabulary || vocabulary.checks > 1) && <span data-org-score="true" className={chip}>{vocabulary && <>{gameMessage(t, 'games.review.practice_round', 'Practice round')} · </>}{compare && <>{gameMessage(t, 'games.progress.final', 'Final check')} </>}<bdi dir="ltr">{correct}/{total}</bdi> {gameMessage(t, 'common.correct', 'correct')}</span>}
            {progress && <span data-org-score="true" className={chip}>{score} {_alloW2DT("games.ui.pts", "pts")}</span>}
            {progress?.answerRevealed && <span data-org-score="true" className={chip}>{gameMessage(t, 'games.progress.after_example', 'Practiced after seeing an example')}</span>}
          </>}
          {progress?.hintsUsed > 0 && <span data-org-score="true" className={chip}>{gameMessage(t, 'games.progress.moves', 'Hint moves')} · {progress.hintsUsed}</span>}
        </div>
      </div>
      {vocabulary && practiceButton && <div className="px-3 pt-3 text-center">{practiceButton}</div>}
      {onRecall && <div className="px-3 pt-3 text-center">
        <button type="button" data-recall-start onClick={onRecall} className="min-h-11 px-5 py-2 rounded-full text-sm font-bold bg-indigo-50 border border-indigo-300 text-indigo-900 hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
          {gameMessage(t, 'games.progress.recall', 'Try one from memory · no points')}
        </button>
      </div>}
      <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-3">
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={idx} data-review-row={example ? 'example' : item.status === 'correct' ? 'correct' : vocabulary && item.status === 'unanswered' ? 'unanswered' : 'incorrect'} className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
              example || (vocabulary && item.status === 'unanswered') ? 'border-slate-300' : item.status === 'correct' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
            }`}>
              <div aria-hidden={!example} className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-black ${
                example ? 'bg-indigo-700 text-white' : vocabulary && item.status === 'unanswered' ? 'bg-slate-600 text-white' : item.status === 'correct' ? 'bg-green-700 text-white' : 'bg-red-700 text-white'
              }`} data-review-badge={example ? 'example' : item.status === 'correct' ? 'correct' : vocabulary && item.status === 'unanswered' ? 'unanswered' : 'incorrect'}>
                {example ? idx + 1 : item.status === 'correct' ? '\u2713' : vocabulary && item.status === 'unanswered' ? '\u2013' : '\u2717'}
              </div>
              <span className="sr-only">{example ? '' : item.status === 'correct' ? gameMessage(t, 'common.correct', 'Correct') : item.status === 'unanswered' ? gameMessage(t, 'games.review.unanswered', 'Not answered') : gameMessage(t, 'common.incorrect', 'Incorrect')}</span>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm text-slate-800 break-words">{item.label}</div>
                {item.detail && <div className="text-sm leading-relaxed text-slate-600 break-words">{item.detail}</div>}
                {item.note && <p className="mt-1 text-xs font-semibold text-slate-600">{item.note}</p>}
              </div>
              <SpeakButton text={vocabulary ? [item.label, item.detail, item.note].filter(Boolean).join('. ') : progress && item.detail ? [item.label, item.detail].join('. ') : item.label} size={12} />
            </div>
          ))}
        </div>
      </div>
      <div data-game-review-footer="true" className="p-3 border-t border-slate-200 flex flex-wrap gap-2 justify-center">
        {!vocabulary && practiceButton}
        <button type="button" data-org-primary-btn="true" onClick={onPlayAgain} className="min-h-11 px-5 py-2 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors flex items-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
          <RefreshCw size={14} aria-hidden="true" /> {playAgainLabel || gameMessage(t, 'memory.play_again', 'Play Again')}
        </button>
        <button type="button" onClick={onClose} className="min-h-11 px-5 py-2 rounded-full text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
          {t('common.close') || 'Close'}
        </button>
      </div>
    </div>
  );
};

const MemoryGame = React.memo(({ data, onClose, onScoreUpdate, onGameComplete, roundSize = 10, baseLanguage }) => {
  const { t, appliedUiLanguage, currentUiLanguage } = useContext(LanguageContext) || { t: k => k };
  const uiLang = appliedUiLanguage || currentUiLanguage || '';
  const baseLang = useMemo(() => gameResolveBaseLanguage(data, baseLanguage), [data, baseLanguage]);
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const availableLangs = useMemo(() => {
    const langs = [];
    const seen = new Set();
    if (Array.isArray(data)) {
      data.forEach(item => {
        if (!item || !item.translations || typeof item.translations !== 'object') return;
        Object.keys(item.translations).forEach(lang => {
          if (seen.has(lang) || gameSameLanguage(lang, baseLang)) return;
          const parsed = gameGlossaryTranslationParts(item.translations[lang]);
          if (parsed.term) {
            seen.add(lang);
            langs.push(lang);
          }
        });
      });
    }
    return langs;
  }, [data, baseLang]);
  const uiMatchedLang = useMemo(() => gameMatchUiLanguage(availableLangs, baseLang, uiLang), [availableLangs, baseLang, uiLang]);
  const userPickedModeRef = useRef(false);
  const [gameMode, setGameMode] = useState(() => (uiMatchedLang ? 'lang:' + uiMatchedLang : 'smart'));
  const [showVowelMarks, setShowVowelMarks] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [audioHintsEnabled, setAudioHintsEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [mismatchIndices, setMismatchIndices] = useState([]);
  const [scoreDelta, setScoreDelta] = useState(null);
  const [pendingMode, setPendingMode] = useState(null);
  const targetLang = gameMode.startsWith('lang:') ? gameMode.slice(5) : '';
  const activeTargetLang = targetLang && availableLangs.includes(targetLang) ? targetLang : '';
  useEffect(() => {
    if (targetLang && !availableLangs.includes(targetLang)) setGameMode(uiMatchedLang ? 'lang:' + uiMatchedLang : 'smart');
    else if (!userPickedModeRef.current && uiMatchedLang && gameMode === 'smart') setGameMode('lang:' + uiMatchedLang);
  }, [targetLang, availableLangs, uiMatchedLang]);
  const cardRefs = useRef([]);
  const gridRef = useRef(null);
  const modeSelectRef = useRef(null);
  const modeDialogRef = useRef(null);
  const memoryRegionRef = useRef(null);
  const memoryFullscreenToggleRef = useRef(null);
  const memoryPlayAgainRef = useRef(null);
  const scoreDeltaTimerRef = useRef(null);
  const pairTimerRef = useRef(null);
  useEffect(() => () => clearTimeout(pairTimerRef.current), []);
  useGameDialogFocus(memoryRegionRef, memoryFullscreenToggleRef, () => setIsFullscreen(false), isFullscreen);
  const flashScoreDelta = (delta) => {
    if (scoreDeltaTimerRef.current) clearTimeout(scoreDeltaTimerRef.current);
    setScoreDelta(delta);
    scoreDeltaTimerRef.current = setTimeout(() => setScoreDelta(null), 900);
  };
  useEffect(() => () => { if (scoreDeltaTimerRef.current) clearTimeout(scoreDeltaTimerRef.current); }, []);
  useEffect(() => {
    if (!pendingMode) return;
    modeDialogRef.current?.querySelector('[data-safe-default="true"]')?.focus();
  }, [pendingMode]);
  const closeModeDialog = () => {
    setPendingMode(null);
    window.setTimeout(() => modeSelectRef.current?.focus(), 0);
  };
  const confirmModeChange = () => {
    const nextMode = pendingMode;
    setPendingMode(null);
    if (nextMode) { userPickedModeRef.current = true; setGameMode(nextMode); }
    window.setTimeout(() => modeSelectRef.current?.focus(), 0);
  };
  const requestModeChange = (event) => {
    const nextMode = event.target.value;
    if (nextMode === gameMode) return;
    const inProgress = moves > 0 && !isWon;
    if (inProgress) setPendingMode(nextMode);
    else { userPickedModeRef.current = true; setGameMode(nextMode); }
  };
  useEffect(() => {
    initializeGame();
  }, [data, gameMode, activeTargetLang, roundSize]);
  const initializeGame = () => {
    clearTimeout(pairTimerRef.current);
    clearTimeout(scoreDeltaTimerRef.current);
    setScoreDelta(null);
    const gameItems = fisherYatesShuffle((Array.isArray(data) ? data : []).filter(item => {
      if (!item || typeof item.term !== 'string' || !item.term.trim()) return false;
      if (activeTargetLang) {
        const parsed = gameGlossaryTranslationParts(item.translations ? item.translations[activeTargetLang] : null);
        return !!parsed.term;
      }
      return (typeof item.def === 'string' && item.def.trim()) || item.image;
    })).slice(0, Math.max(1, Math.min(10, Math.floor(Number(roundSize)) || 10)));
    const deck = gameItems.flatMap((item, index) => {
      const pairId = index;
      if (activeTargetLang) {
        const parsed = gameGlossaryTranslationParts(item.translations ? item.translations[activeTargetLang] : null);
        const targetTerm = parsed.term || '';
        const card1 = {
          id: `p${index}-1`,
          pairId,
          content: item.term,
          type: 'text',
          isTerm: true,
          speechLang: baseLang !== 'English' ? baseLang : '',
          accessibleLabel: `Term: ${item.term}`
        };
        const card2 = {
          id: `p${index}-2`,
          pairId,
          content: targetTerm,
          type: 'target-lang',
          isTerm: true,
          targetLang: activeTargetLang,
          speechLang: activeTargetLang,
          transliteration: parsed.transliteration || '',
          isRtl: targetTerm ? gameScriptIsRtl(gameScriptOf(targetTerm)) : false,
          hasVowels: matchingHasVowelMarks(targetTerm),
          accessibleLabel: `${activeTargetLang}: ${targetTerm}`
        };
        return [card1, card2];
      }
      let strategy = gameMode;
      if (strategy === 'smart') {
          strategy = item.image ? 'term-image' : 'term-def';
      }
      else if (strategy === 'mixed') {
          const options = ['term-def', 'term-image', 'image-def'];
          strategy = options[Math.floor(Math.random() * options.length)];
      }
      if ((strategy === 'term-image' || strategy === 'image-def') && !item.image) {
          strategy = 'term-def';
      }
      if (!item.def && item.image) strategy = 'term-image';
      let content1, type1, isTerm1, accessibleLabel1;
      let content2, type2, isTerm2, accessibleLabel2;
      const imageDescription = item.imageAlt || item.imageDescription || '';
      const meaningfulImageLabel = imageDescription || (typeof item.def === 'string' && item.def.trim()) || (t('games.memory.image_clue') || 'Image clue');
      switch (strategy) {
          case 'term-def':
              content1 = item.term; type1 = 'text'; isTerm1 = true; accessibleLabel1 = `Term: ${item.term}`;
              content2 = item.def; type2 = 'text'; isTerm2 = false; accessibleLabel2 = `Definition: ${item.def}`;
              break;
          case 'image-def':
              content1 = item.image; type1 = 'image'; isTerm1 = false; accessibleLabel1 = meaningfulImageLabel;
              content2 = item.def; type2 = 'text'; isTerm2 = false; accessibleLabel2 = `Definition: ${item.def}`;
              break;
          case 'term-image':
          default:
              content1 = item.term; type1 = 'text'; isTerm1 = true; accessibleLabel1 = `Term: ${item.term}`;
              content2 = item.image; type2 = 'image'; isTerm2 = false; accessibleLabel2 = meaningfulImageLabel;
              break;
      }
      const card1 = {
        id: `p${index}-1`,
        pairId,
        content: content1,
        type: type1,
        isTerm: isTerm1,
        accessibleLabel: accessibleLabel1
      };
      const card2 = {
        id: `p${index}-2`,
        pairId,
        content: content2,
        type: type2,
        isTerm: isTerm2,
        accessibleLabel: accessibleLabel2
      };
      return [card1, card2];
    });
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    setCards(deck);
    setFlippedIndices([]);
    setMatchedPairs(new Set());
    setMismatchIndices([]);
    setMoves(0);
    setScore(0);
    setIsWon(false);
    setAnnouncement(`Game started. ${deck.length} cards. Use arrow keys or tab to navigate. Press Enter or Space to flip.`);
    cardRefs.current = cardRefs.current.slice(0, deck.length);
  };
  const handleCardClick = (index) => {
    if (
      !cards[index] || flippedIndices.includes(index) ||
      matchedPairs.has(cards[index].pairId) ||
      flippedIndices.length >= 2
    ) return;
    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);
    const flippedCard = cards[index];
    const cardContent = flippedCard.accessibleLabel || flippedCard.content;
    setAnnouncement(`Flipped ${cardContent}`);
    if (audioHintsEnabled && flippedCard && flippedCard.type !== 'image' && flippedCard.content && typeof window !== 'undefined') {
      const player = window.AlloSpeechPlayer;
      if (player && typeof player.speak === 'function') {
        if (flippedCard.speechLang) player.speak(String(flippedCard.content), { language: flippedCard.speechLang });
        else player.speak(String(flippedCard.content));
      }
    }
    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const card1 = cards[newFlipped[0]];
      const card2 = cards[newFlipped[1]];
      if (card1.pairId === card2.pairId) {
        setScore(s => s + 30);
        flashScoreDelta(30);
        pairTimerRef.current = setTimeout(() => {
          setMatchedPairs(prev => {
            const newSet = new Set(prev);
            newSet.add(card1.pairId);
            return newSet;
          });
          setFlippedIndices([]);
          setAnnouncement(t('memory.announcement_match'));
        }, 500);
      } else {
        setScore(s => Math.max(0, s - 5));
        flashScoreDelta(-5);
        setMismatchIndices(newFlipped);
        pairTimerRef.current = setTimeout(() => {
          setFlippedIndices([]);
          setMismatchIndices([]);
          setAnnouncement(t('memory.announcement_mismatch'));
        }, 1500);
      }
    }
  };
  const handleKeyDown = (e, index) => {
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCardClick(index);
        return;
    }
    const getCols = () => {
        const grid = gridRef.current;
        if (!grid || grid.children.length === 0) return 1;
        const firstTop = grid.children[0].offsetTop;
        let count = 0;
        for (const child of grid.children) {
            if (child.offsetTop === firstTop) count++;
            else break;
        }
        return count || 1;
    };
    const cols = getCols();
    const total = cards.length;
    let nextIndex = null;
    if (e.key === 'ArrowRight') {
        nextIndex = index + 1;
    } else if (e.key === 'ArrowLeft') {
        nextIndex = index - 1;
    } else if (e.key === 'ArrowDown') {
        nextIndex = index + cols;
    } else if (e.key === 'ArrowUp') {
        nextIndex = index - cols;
    }
    if (nextIndex !== null && nextIndex >= 0 && nextIndex < total) {
        e.preventDefault();
        if (cardRefs.current[nextIndex]) {
            cardRefs.current[nextIndex].focus();
        }
    }
  };
  useEffect(() => {
    if (!isWon && cards.length > 0 && matchedPairs.size === cards.length / 2) {
      setIsWon(true);
      setAnnouncement(t('memory.victory'));
      requestAnimationFrame(() => memoryPlayAgainRef.current?.focus());
      if (onScoreUpdate) onScoreUpdate(score, "Memory Match Complete");
      if (onGameComplete) {
        onGameComplete('memory', {
          score: score,
          pairsMatched: matchedPairs.size,
          totalPairs: cards.length / 2,
          attempts: moves
        });
      }
    }
  }, [matchedPairs, cards.length, isWon, onScoreUpdate, onGameComplete, score, moves]);
  const totalPairs = cards.length / 2;
  const progressPct = totalPairs > 0 ? Math.round((matchedPairs.size / totalPairs) * 100) : 0;
  return (
    <section
      ref={memoryRegionRef}
      {...(isFullscreen ? { role: 'dialog', 'aria-modal': 'true', tabIndex: -1 } : { role: 'region' })}
      aria-labelledby="memory-game-title"
      className={`p-6 motion-safe:transition-all motion-safe:duration-300 ${isFullscreen ? 'fixed inset-0 z-[260] overflow-y-auto h-screen w-screen rounded-none bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900' : 'rounded-xl border-2 border-indigo-200 shadow-inner mb-6 relative bg-slate-100'}`}
    >
      <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
      {cards.length === 0 && <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">{gameMessage(t, 'games.memory.empty', 'Add glossary terms with a definition or picture to play Memory.')}</p>}
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4 ${isFullscreen ? 'sticky top-0 z-30 bg-slate-900/70 backdrop-blur-md py-3 px-2 -mx-2 rounded-xl border border-white/10' : ''}`}>
        <div>
          <h3 id="memory-game-title" className={`font-bold text-lg flex items-center gap-2 ${isFullscreen ? 'text-white' : 'text-indigo-900'}`}>
            <Brain size={20} aria-hidden="true" /> {t('memory.title')}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className={`inline-flex items-center gap-1 text-xs font-bold border px-2 py-0.5 rounded-full ${isFullscreen ? 'bg-white/10 text-slate-100 border-white/20' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                <RefreshCw size={10} className={isFullscreen ? 'text-slate-200' : 'text-slate-600'} aria-hidden="true" /> {t('memory.moves')}: {moves}
              </span>
              <span className={`relative inline-flex items-center gap-1 text-xs font-bold border px-2 py-0.5 rounded-full ${!useReducedMotion() ? 'transition-all' : ''} ${scoreDelta !== null ? (scoreDelta > 0 ? `ring-2 ring-emerald-400 ${!useReducedMotion() ? 'scale-105' : ''}` : `ring-2 ring-red-400 ${!useReducedMotion() ? 'scale-105' : ''}`) : ''} ${isFullscreen ? 'bg-indigo-500/20 text-indigo-100 border-indigo-400/40' : 'bg-indigo-100 text-indigo-700 border-indigo-200'}`}>
                <Trophy size={10} className="text-yellow-500" aria-hidden="true" /> {t('memory.score')}: {score}
                {scoreDelta !== null && (
                  <span className={`absolute -top-5 end-0 text-xs font-black pointer-events-none ${isFullscreen ? (scoreDelta > 0 ? 'text-emerald-300' : 'text-red-300') : (scoreDelta > 0 ? 'text-emerald-700' : 'text-red-700')} ${!useReducedMotion() ? 'animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-1 duration-300' : ''}`}>
                    {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta}
                  </span>
                )}
              </span>
              <span className={`inline-flex items-center gap-1 text-xs font-bold border px-2 py-0.5 rounded-full ${isFullscreen ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/40' : 'bg-emerald-100 text-emerald-700 border-emerald-200'}`}>
                <CheckCircle2 size={10} className={isFullscreen ? 'text-emerald-300' : 'text-emerald-700'} aria-hidden="true" /> {t('memory.pairs')}: {matchedPairs.size}/{totalPairs}
              </span>
          </div>
        </div>
        <div className={`flex flex-wrap items-center gap-1 p-1 rounded-full shadow-sm ${isFullscreen ? 'bg-white/10 border border-white/20 backdrop-blur-md' : 'bg-white border border-slate-400'}`}>
          <select ref={modeSelectRef} aria-label={t('common.selection')}
            value={gameMode}
            onChange={requestModeChange}
            className={`min-h-11 text-xs font-bold rounded-full px-3 py-1.5 focus:ring-2 focus:ring-indigo-300 cursor-pointer ${isFullscreen ? 'bg-white/10 text-white border-0 [&>option]:text-slate-800' : 'bg-transparent text-indigo-700 border-0'}`}
            data-help-key="memory_mode_select"
          >
            <option value="smart">{t('memory.modes.smart')}</option>
            <option value="term-def">{t('memory.modes.term_def')}</option>
            <option value="term-image">{t('memory.modes.term_image')}</option>
            <option value="image-def">{t('memory.modes.image_def')}</option>
            <option value="mixed">{t('memory.modes.mixed')}</option>
            {availableLangs.map(lang => (
              <option key={`lang:${lang}`} value={`lang:${lang}`}>{lang}</option>
            ))}
          </select>
          <button type="button"
            onClick={initializeGame}
            className={`min-h-11 text-xs flex items-center gap-1 px-3 py-1.5 rounded-full font-bold transition-colors focus:ring-2 focus:ring-indigo-500 ${isFullscreen ? 'text-white hover:bg-white/10' : 'text-indigo-600 hover:bg-indigo-50'}`}
            aria-label={t('memory.reset')}
            data-help-key="memory_reset_btn"
          >
            <RefreshCw size={14} aria-hidden="true"/> {t('memory.reset')}
          </button>
          <button type="button"
            ref={memoryFullscreenToggleRef}
            onClick={() => setIsFullscreen(prev => !prev)}
            className={`min-w-11 min-h-11 p-1.5 rounded-full transition-colors focus:ring-2 focus:ring-indigo-500 ${isFullscreen ? 'text-white hover:bg-white/10' : 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50'}`}
            title={isFullscreen ? t('memory.exit_fullscreen') : t('memory.fullscreen')}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? t('memory.exit_fullscreen') : t('memory.fullscreen')}
            data-help-key="memory_fullscreen_btn"
          >
            {isFullscreen ? <Minimize size={18} aria-hidden="true"/> : <Maximize size={18} aria-hidden="true"/>}
          </button>
          <GameReadingSettingsButton className={isFullscreen ? 'text-white hover:bg-white/10 focus-visible:ring-indigo-300' : 'text-slate-600 allo-ghov-tint focus-visible:ring-indigo-500'} />
          <button type="button" onClick={onClose} className={`min-w-11 min-h-11 p-1.5 rounded-full transition-colors focus:ring-2 focus:ring-indigo-500 ${isFullscreen ? 'text-white hover:bg-white/10' : 'text-slate-600 hover:text-slate-700 hover:bg-slate-100'}`} aria-label={t('memory.close_aria')}><X size={18} aria-hidden="true"/></button>
        </div>
      </div>
      {!isWon && activeTargetLang && cards.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-3" data-memory-lang-controls="1">
          {cards.some(c => c.hasVowels) && (
            <button
              type="button"
              onClick={() => setShowVowelMarks(v => !v)}
              aria-pressed={showVowelMarks}
              data-memory-vowel-marks-toggle="1"
              className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors focus:ring-2 focus:ring-indigo-500 ${isFullscreen ? (showVowelMarks ? 'bg-indigo-500/30 border-indigo-300/60 text-white' : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/15') : (showVowelMarks ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50')}`}
            >
              {showVowelMarks ? gameMessage(t, 'glossary.vowel_marks_on', 'Vowel marks: On') : gameMessage(t, 'glossary.vowel_marks_off', 'Vowel marks: Off')}
            </button>
          )}
          {cards.some(c => c.transliteration) && (
            <button
              type="button"
              onClick={() => setShowTransliteration(v => !v)}
              aria-pressed={showTransliteration}
              data-memory-transliteration-toggle="1"
              className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors focus:ring-2 focus:ring-indigo-500 ${isFullscreen ? (showTransliteration ? 'bg-indigo-500/30 border-indigo-300/60 text-white' : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/15') : (showTransliteration ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50')}`}
            >
              {showTransliteration ? gameMessage(t, 'glossary.transliteration_on', 'Transliteration: On') : gameMessage(t, 'glossary.transliteration_off', 'Transliteration: Off')}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const next = !audioHintsEnabled;
              setAudioHintsEnabled(next);
              if (!next && typeof window !== 'undefined') window.AlloSpeechPlayer?.stop?.();
            }}
            aria-pressed={audioHintsEnabled}
            data-memory-audio-hints="1"
            className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors focus:ring-2 focus:ring-indigo-500 ${isFullscreen ? (audioHintsEnabled ? 'bg-indigo-500/30 border-indigo-300/60 text-white' : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/15') : (audioHintsEnabled ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50')}`}
          >
            <Volume2 size={14} aria-hidden="true" />
            <span>{t('a11y.read_aloud') || 'Audio hints'}</span>
          </button>
        </div>
      )}
      {!isWon && totalPairs > 0 && (
        <div className="mb-5">
          <div className={`flex items-center justify-between text-xs font-bold uppercase tracking-wider mb-1.5 ${isFullscreen ? 'text-slate-300' : 'text-slate-600'}`}>
            <span>{t('memory.pairs')}</span>
            <span>{progressPct}%</span>
          </div>
          <div className={`h-2 w-full rounded-full overflow-hidden ${isFullscreen ? 'bg-white/10' : 'bg-slate-200'}`}>
            <div
              className={`h-full rounded-full bg-gradient-to-r from-indigo-500 via-indigo-500 to-emerald-500 ${!useReducedMotion() ? 'transition-all duration-500 ease-out' : ''}`}
              style={{ width: `${progressPct}%` }}
              role="progressbar"
              aria-label={t('memory.pairs') || 'Pairs progress'}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
            />
          </div>
        </div>
      )}
      {isWon ? (() => {
          const perfect = totalPairs > 0 && moves === totalPairs;
          const great = totalPairs > 0 && moves <= Math.ceil(totalPairs * 1.5);
          const stars = perfect ? 3 : great ? 2 : 1;
          const accuracy = moves > 0 ? Math.round((totalPairs / moves) * 100) : 100;
          const cardBg = isFullscreen ? 'bg-white/10 border-white/20 backdrop-blur-md' : 'bg-white border-slate-200';
          const labelColor = isFullscreen ? 'text-slate-300' : 'text-slate-600';
          const valueColor = isFullscreen ? 'text-white' : 'text-slate-900';
          return (
          <div role="status" className={`flex flex-col items-center justify-center py-8 px-4 text-center${useReducedMotion() ? '' : ' animate-in motion-reduce:animate-none zoom-in duration-300'}`}>
            {!useReducedMotion() && <ConfettiExplosion />}
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-lg ${isFullscreen ? 'bg-yellow-400/20 text-yellow-300 ring-2 ring-yellow-400/40' : 'bg-yellow-100 text-yellow-700'}`}>
              <Trophy size={40} className="fill-current" aria-hidden="true" />
            </div>
            <h2 className={`text-2xl font-black mb-3 ${isFullscreen ? 'text-white' : 'text-slate-800'}`}>{t('memory.victory')}</h2>
            <div role="group" className={`flex items-center gap-1 mb-4 ${!useReducedMotion() ? 'animate-in motion-reduce:animate-none zoom-in duration-500' : ''}`} aria-label={_alloW2DT("games.ui.out_of_3_stars", "{v1} out of 3 stars", { v1: stars })}>
              {[0, 1, 2].map(i => (
                <Star
                  key={i}
                  size={32}
                  className={i < stars ? 'text-yellow-400 fill-yellow-400 drop-shadow-md' : (isFullscreen ? 'text-white/20' : 'text-slate-300')}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              ))}
            </div>
            <div className={`grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-md mb-6`}>
              <div className={`rounded-xl border p-3 ${cardBg}`}>
                <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${labelColor}`}>{t('memory.score')}</div>
                <div className={`text-xl font-black ${valueColor}`}>{score}</div>
              </div>
              <div className={`rounded-xl border p-3 ${cardBg}`}>
                <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${labelColor}`}>{t('memory.moves')}</div>
                <div className={`text-xl font-black ${valueColor}`}>{moves}</div>
              </div>
              <div className={`rounded-xl border p-3 ${cardBg}`}>
                <div className={`text-xs font-bold uppercase tracking-wider mb-1 ${labelColor}`}>{_alloW2DT("games.ui.accuracy", "Accuracy")}</div>
                <div className={`text-xl font-black ${valueColor}`}>{accuracy}%</div>
              </div>
            </div>
            <p className={`text-sm mb-6 ${isFullscreen ? 'text-slate-300' : 'text-slate-600'}`}>{t('memory.cleared_message', { moves })}</p>
            <button
              ref={memoryPlayAgainRef}
              type="button"
              onClick={initializeGame}
              className="min-h-11 bg-gradient-to-br from-indigo-700 to-indigo-700 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-indigo-500/30 motion-safe:hover:shadow-indigo-500/50 motion-safe:hover:scale-105 motion-safe:transition-all motion-safe:active:scale-95 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              {t('memory.play_again')}
            </button>
          </div>
          );
      })() : (
        <div
          ref={gridRef}
          className="grid gap-2 sm:gap-3"
          style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${isFullscreen ? '130px' : '110px'}, 1fr))` }}
          role="group"
          aria-label={t('memory.board_aria')}
        >
          {cards.map((card, index) => {
            const isFlipped = flippedIndices.includes(index) || matchedPairs.has(card.pairId);
            const isMatched = matchedPairs.has(card.pairId);
            const isMismatch = mismatchIndices.includes(index);
            let ariaLabel = `${t('memory.card_prefix')} ${index + 1}`;
            if (isMatched) {
                ariaLabel += `, ${t('memory.matched_suffix')}: ${card.accessibleLabel || card.content}`;
            } else if (isFlipped) {
                ariaLabel += `, ${t('memory.face_up_suffix')}: ${card.accessibleLabel || card.content}`;
            } else {
                ariaLabel += `, ${t('memory.face_down_suffix')}`;
            }
            return (
              <div
                key={index}
                ref={el => cardRefs.current[index] = el}
                onClick={() => handleCardClick(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                tabIndex={0}
                role="button"
                aria-label={ariaLabel}
                aria-disabled={isFlipped || isMatched}
                className={`aspect-square cursor-pointer perspective-1000 group relative ${isMatched ? 'opacity-100 cursor-default' : ''} ${isMismatch && !useReducedMotion() ? 'animate-shake' : ''} ${isMatched && !useReducedMotion() ? 'animate-[pop_0.45s_ease-out]' : ''} focus:ring-4 focus:ring-indigo-400 focus:ring-offset-2 rounded-xl ${!useReducedMotion() ? 'transition-transform' : ''} ${!isFlipped && !isMatched && !useReducedMotion() ? 'hover:-translate-y-1 hover:scale-[1.03]' : ''}`}
                data-help-key="memory_card_item"
              >
                <div className={`w-full h-full ${!useReducedMotion() ? 'transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]' : ''} transform-style-3d rounded-xl border-2 ${isFlipped ? `rotate-y-180 ${isMismatch ? 'border-red-400 shadow-lg shadow-red-200' : isMatched ? 'border-green-400 shadow-lg shadow-green-200' : 'border-indigo-300 shadow-md'}` : 'rotate-y-0 border-slate-200 bg-white shadow-sm group-hover:shadow-md'}`}>
                  <div data-memory-face="back" className="absolute inset-0 backface-hidden flex items-center justify-center rounded-xl overflow-hidden bg-gradient-to-br from-indigo-100 via-indigo-100 to-indigo-200 group-hover:from-indigo-200 group-hover:to-indigo-300 transition-colors">
                    <div className="absolute inset-0 opacity-40" style={{
                      backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.6) 0, transparent 40%), radial-gradient(circle at 80% 80%, rgba(99,102,241,0.25) 0, transparent 45%)'
                    }}></div>
                    <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-indigo-600 shadow-inner ring-1 ring-indigo-200/60">
                      <HelpCircle size={20} strokeWidth={2.25} aria-hidden="true" />
                    </div>
                  </div>
                  <div data-memory-face="front" data-memory-state={isMismatch ? 'mismatch' : isMatched ? 'matched' : isFlipped ? 'flipped' : 'down'} aria-hidden={!(isFlipped || isMatched)} className={`absolute inset-0 backface-hidden rotate-y-180 rounded-xl flex items-center justify-center p-2 text-center overflow-hidden ${isMismatch ? 'bg-red-50' : isMatched ? 'bg-green-50' : 'bg-white'}`}>
                    {(isFlipped || isMatched) ? (card.type === 'image' ? (
                      <img loading="lazy"
                        src={card.content}
                        alt={card.accessibleLabel || t('games.memory.card_alt') || 'memory card'}
                        className="w-full h-full object-contain rounded"
                        decoding="async"
                      />
                    ) : card.type === 'target-lang' ? (
                      <div className="w-full h-full flex flex-col items-center justify-center overflow-y-auto custom-scrollbar px-1 gap-0.5">
                        <bdi
                          dir={card.isRtl ? 'rtl' : 'ltr'}
                          lang={gameBcp47(card.targetLang)}
                          data-memory-target-term={card.targetLang}
                          className={`font-bold w-full leading-snug text-sm sm:text-base ${isMismatch ? 'text-red-900' : isMatched ? 'text-green-900' : 'text-slate-900'}`}
                        >
                          {showVowelMarks ? card.content : matchingStripVowelMarks(card.content)}
                        </bdi>
                        {showTransliteration && card.transliteration && (
                          <span dir="ltr" data-memory-transliteration={card.targetLang} className="text-[11px] font-medium text-indigo-700 leading-tight">
                            {card.transliteration}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="w-full h-full flex justify-center overflow-y-auto custom-scrollbar px-1">
                          <p className={`font-bold w-full my-auto leading-tight ${isMismatch ? 'text-red-900' : isMatched ? 'text-green-900' : 'text-slate-800'} ${card.isTerm ? 'text-xs sm:text-sm' : 'text-xs sm:text-xs font-normal text-slate-600 leading-snug'}`}>
                            {card.content}
                          </p>
                      </div>
                    )) : null}
                    {isMatched && <MatchVisuals />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {pendingMode && (
        <div role="presentation" className="fixed inset-0 z-[270] bg-black/70 flex items-center justify-center p-4">
          <div
            ref={modeDialogRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="memory-mode-dialog-title"
            aria-describedby="memory-mode-dialog-description"
            onKeyDown={event => {
              if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
              if (event.key === 'Escape') { event.preventDefault(); closeModeDialog(); return; }
              if (event.key !== 'Tab') return;
              const focusable = getGameDialogFocusable(event.currentTarget);
              if (!focusable.length) { event.preventDefault(); return; }
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
              else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
            }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 id="memory-mode-dialog-title" className="text-lg font-black text-slate-900">{t('memory.mode_switch_title') || 'Restart with a different mode?'}</h3>
            <p id="memory-mode-dialog-description" className="mt-3 text-sm text-slate-700">{t('memory.mode_switch_confirm') || 'Changing the mode will restart this round. Your current moves and matched pairs will be cleared.'}</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" data-safe-default="true" onClick={closeModeDialog} className="min-h-11 rounded-lg border border-slate-400 px-4 py-2 font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500">{t('common.cancel') || 'Cancel'}</button>
              <button type="button" onClick={confirmModeChange} className="min-h-11 rounded-lg bg-red-700 px-4 py-2 font-bold text-white focus:ring-2 focus:ring-red-500 focus:ring-offset-2">{t('memory.restart') || 'Restart round'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
// Ignore descriptions belonging to an earlier image, just as the glossary does.
function matchingImageDescription(item) {
  if (item.imageDecorative === true || typeof item.imageAlt !== 'string') return '';
  if (item.imageAltHash) {
    const image = typeof item.image === 'string' ? item.image : '';
    let hash = 0x811c9dc5;
    const mix = code => { hash ^= code; hash = Math.imul(hash, 0x01000193) >>> 0; };
    String(image.length).split('').forEach(ch => mix(ch.charCodeAt(0)));
    const step = Math.max(1, Math.floor(image.length / 4096));
    for (let i = 0; i < image.length; i += step) mix(image.charCodeAt(i));
    if (item.imageAltHash !== 'img-' + image.length.toString(36) + '-' + hash.toString(16).padStart(8, '0')) return '';
  }
  return item.imageAlt.trim();
}
const MATCHING_VOWEL_MARKS_RE = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u064B-\u065F\u0670\u06D6-\u06ED]/g;
function matchingHasVowelMarks(text) {
  return typeof text === 'string' && /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u064B-\u065F\u0670\u06D6-\u06ED]/.test(text);
}
function matchingStripVowelMarks(text) {
  return typeof text === 'string' ? text.replace(MATCHING_VOWEL_MARKS_RE, '') : '';
}
function MatchingClue({ clue, pictureMode, targetLang, mixedMode = false, showVowelMarks = true, showTransliteration = false, t }) { if (typeof t === 'function') _alloW2DTFn = t;
  const [failedImage, setFailedImage] = useState(null);
  const effectiveLang = (!pictureMode && targetLang) ? targetLang : (clue.kind === 'target-lang' ? clue.targetLang : '');
  if (effectiveLang) {
    const displayed = showVowelMarks ? clue.text : matchingStripVowelMarks(clue.text);
    return <span className="w-full min-w-0 flex flex-col items-center justify-center text-center gap-0.5">
      {mixedMode && <span data-matching-mixed-tag="language" className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">{gameLanguageLabel(t, effectiveLang)}</span>}
      <bdi dir={clue.isRtl ? 'rtl' : 'ltr'} lang={gameBcp47(effectiveLang)} data-matching-target-term={effectiveLang} className="text-base sm:text-lg font-bold text-slate-900 leading-snug">{displayed}</bdi>
      {showTransliteration && clue.transliteration && <span dir="ltr" data-matching-transliteration={effectiveLang} className="text-xs font-medium text-indigo-700">{clue.transliteration}</span>}
    </span>;
  }
  const usePicture = pictureMode || clue.kind === 'picture';
  if (!usePicture) return <span>{clue.text}</span>;
  return <figure className="w-full min-w-0 flex flex-col items-center justify-center gap-1">
    {clue.image && failedImage !== clue.image
      ? <img src={clue.image} alt={clue.text} draggable={false} onError={() => setFailedImage(clue.image)} style={{ width: '100%', height: 104, objectFit: 'contain' }} />
      : <div><span className="block text-xs font-semibold text-slate-600">{clue.image ? gameMessage(t, 'matching.picture_unavailable', 'Picture unavailable') : gameMessage(t, 'matching.definition_clue', 'Definition clue')}</span><span>{clue.definition || clue.text}</span></div>}
    {clue.image && clue.credit && <figcaption className="text-xs leading-tight text-slate-600 break-words">{clue.credit}</figcaption>}
  </figure>;
}
// A retry contains only the words a learner wants to revisit. Keep its local
// score separate from the full set. Reused item objects distinguish homonyms
// without sending the words, clues or guesses to the completion history.
let vocabularySetNumber = 0;
const useVocabularyProgress = () => {
  const session = useRef(null);
  const [summary, setSummary] = useState(null);
  const reset = () => {
    session.current = null;
    setSummary(null);
  };
  const check = (total, rows) => {
    if (!session.current) {
      session.current = {
        id: Date.now().toString(36) + '-' + (++vocabularySetNumber).toString(36),
        attempted: new Set(), solved: new Set(), points: 0
      };
    }
    const state = session.current;
    const previous = state.summary;
    let newPoints = 0;
    rows.forEach(row => {
      if (!row.item) return;
      if (row.attempted || row.correct) state.attempted.add(row.item);
      if (!row.correct || state.solved.has(row.item)) return;
      state.solved.add(row.item);
      newPoints += row.points;
    });
    state.points += newPoints;
    const next = {
      id: state.id, total, attempted: state.attempted.size, correct: state.solved.size,
      firstAttempted: previous?.firstAttempted ?? state.attempted.size,
      firstCorrect: previous?.firstCorrect ?? state.solved.size,
      firstIndependent: previous?.firstIndependent ?? rows.filter(row => row.correct && !row.supported).length,
      checks: (previous?.checks || 0) + 1, points: state.points,
      finishedNow: state.attempted.size === total && previous?.attempted !== total
    };
    state.summary = next;
    setSummary(next);
    return { progress: next, newPoints };
  };
  return { check, reset, summary, isSolved: item => !!session.current?.solved.has(item) };
};

const MatchingGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, roundSize = 8, baseLanguage }) => {
  const { t, appliedUiLanguage, currentUiLanguage } = useContext(LanguageContext) || { t: k => k };
  const uiLang = appliedUiLanguage || currentUiLanguage || '';
  const baseLang = useMemo(() => gameResolveBaseLanguage(data, baseLanguage), [data, baseLanguage]);
  const availableLangs = useMemo(() => {
    const langs = [];
    const seen = new Set();
    if (Array.isArray(data)) {
      data.forEach(item => {
        if (!item || !item.translations || typeof item.translations !== 'object') return;
        Object.keys(item.translations).forEach(lang => {
          if (seen.has(lang) || gameSameLanguage(lang, baseLang)) return;
          const parsed = gameGlossaryTranslationParts(item.translations[lang]);
          if (parsed.term) {
            seen.add(lang);
            langs.push(lang);
          }
        });
      });
    }
    return langs;
  }, [data, baseLang]);
  const uiMatchedLang = useMemo(() => gameMatchUiLanguage(availableLangs, baseLang, uiLang), [availableLangs, baseLang, uiLang]);
  const userPickedModeRef = useRef(false);
  const [clueMode, setClueMode] = useState(() => (uiMatchedLang ? 'lang:' + uiMatchedLang : 'definitions'));
  const [showVowelMarks, setShowVowelMarks] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [isPracticeRound, setIsPracticeRound] = useState(false);
  const targetLang = clueMode.startsWith('lang:') ? clueMode.slice(5) : '';
  const activeTargetLang = targetLang && availableLangs.includes(targetLang) ? targetLang : '';
  useEffect(() => {
    if (targetLang && !availableLangs.includes(targetLang)) setClueMode(uiMatchedLang ? 'lang:' + uiMatchedLang : 'definitions');
    else if (!userPickedModeRef.current && uiMatchedLang && clueMode === 'definitions') setClueMode('lang:' + uiMatchedLang);
  }, [targetLang, availableLangs, uiMatchedLang]);
  const originalRoundRef = useRef([]);
  const vocabulary = useVocabularyProgress();
  const checkedRef = useRef(false);
  const focusRoundRef = useRef(false);
  const [items, setItems] = useState([]);
  const [rightCol, setRightCol] = useState([]);
  const [connections, setConnections] = useState([]);
  const [tempLine, setTempLine] = useState(null);
  const [isChecked, setIsChecked] = useState(false);
  const [snapTarget, setSnapTarget] = useState(null);
  const [keyboardSelectedTerm, setKeyboardSelectedTerm] = useState(null);
  const [audioHintsEnabled, setAudioHintsEnabled] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const scrollRef = useRef(null);
  const canvasRef = useRef(null);
  const termRefs = useRef({});
  const defRefs = useRef({});
  const matchingDialogRef = useRef(null);
  const matchingCloseRef = useRef(null);
  const dragCleanupRef = useRef(null);
  useEffect(() => () => dragCleanupRef.current?.(), []);
  useGameDialogFocus(matchingDialogRef, matchingCloseRef, () => keyboardSelectedTerm ? clearSelection() : onClose?.());
  const readMatchingSelection = (text, lang = '') => {
      if (!audioHintsEnabled || !text || typeof window === 'undefined') return;
      const player = window.AlloSpeechPlayer;
      if (player && typeof player.speak === 'function') {
          if (lang) player.speak(String(text), { language: lang });
          else player.speak(String(text));
      }
  };
  const toggleAudioHints = () => {
      const nextEnabled = !audioHintsEnabled;
      setAudioHintsEnabled(nextEnabled);
      if (!nextEnabled && typeof window !== 'undefined') {
          const player = window.AlloSpeechPlayer;
          if (player && typeof player.stop === 'function') player.stop();
      }
  };
  const shuffleDefinitions = (validItems) => {
      const defs = validItems.map((item, idx) => {
          if (activeTargetLang) {
              return {
                  id: item.id,
                  kind: 'target-lang',
                  text: item.transTerm,
                  image: '',
                  definition: item.def,
                  credit: item.credit,
                  transliteration: item.transLit,
                  isRtl: item.transRtl,
                  hasVowels: item.transHasVowels,
                  targetLang: activeTargetLang
              };
          }
          if (clueMode === 'smart') {
              const usePic = Boolean(item.image);
              return {
                  id: item.id,
                  kind: usePic ? 'picture' : 'definition',
                  text: usePic ? item.description : item.def,
                  image: usePic ? item.image : '',
                  definition: item.def,
                  credit: item.credit,
                  transliteration: '',
                  isRtl: false,
                  hasVowels: false,
                  targetLang: ''
              };
          }
          if (clueMode === 'mixed') {
              const itemLangs = availableLangs.filter(lang => {
                  const p = gameGlossaryTranslationParts(item.translations ? item.translations[lang] : null);
                  return !!p.term;
              });
              const modalities = [];
              if (item.def) modalities.push('definition');
              if (item.image) modalities.push('picture');
              if (itemLangs.length > 0) modalities.push('target-lang');
              const chosen = modalities.length ? modalities[idx % modalities.length] : 'definition';
              if (chosen === 'picture' && item.image) {
                  return {
                      id: item.id,
                      kind: 'picture',
                      text: item.description,
                      image: item.image,
                      definition: item.def,
                      credit: item.credit,
                      transliteration: '',
                      isRtl: false,
                      hasVowels: false,
                      targetLang: ''
                  };
              }
              if (chosen === 'target-lang' && itemLangs.length > 0) {
                  const chosenLang = (uiMatchedLang && itemLangs.includes(uiMatchedLang)) ? uiMatchedLang : itemLangs[idx % itemLangs.length];
                  const p = gameGlossaryTranslationParts(item.translations ? item.translations[chosenLang] : null);
                  return {
                      id: item.id,
                      kind: 'target-lang',
                      text: p.term || item.def,
                      image: '',
                      definition: item.def,
                      credit: item.credit,
                      transliteration: p.transliteration || '',
                      isRtl: p.term ? gameScriptIsRtl(gameScriptOf(p.term)) : false,
                      hasVowels: matchingHasVowelMarks(p.term || ''),
                      targetLang: chosenLang
                  };
              }
              return {
                  id: item.id,
                  kind: 'definition',
                  text: item.def || item.description,
                  image: '',
                  definition: item.def,
                  credit: item.credit,
                  transliteration: '',
                  isRtl: false,
                  hasVowels: false,
                  targetLang: ''
              };
          }
          return {
              id: item.id,
              kind: (clueMode === 'pictures' && item.image) ? 'picture' : 'definition',
              text: (clueMode === 'pictures' && item.image) ? item.description : item.def,
              image: clueMode === 'pictures' ? item.image : '',
              definition: item.def,
              credit: item.credit,
              transliteration: '',
              isRtl: false,
              hasVowels: false,
              targetLang: ''
          };
      });
      if (defs.length <= 1) return defs;
      const originalOrder = defs.map(d => d.id);
      for (let attempt = 0; attempt < 20; attempt++) {
          for (let i = defs.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [defs[i], defs[j]] = [defs[j], defs[i]];
          }
          if (defs.some((d, i) => d.id !== originalOrder[i])) return defs;
      }
      return [...defs.slice(1), defs[0]];
  };
  useEffect(() => {
    dragCleanupRef.current?.();
    setTempLine(null);
    const validItems = fisherYatesShuffle((Array.isArray(data) ? data : []).filter(d => {
      if (!d || typeof d.term !== 'string' || !d.term.trim()) return false;
      if (activeTargetLang) {
        const parsed = gameGlossaryTranslationParts(d.translations ? d.translations[activeTargetLang] : null);
        return !!parsed.term;
      }
      const allowImageOnly = clueMode === 'pictures' || clueMode === 'smart' || clueMode === 'mixed';
      return (typeof d.def === 'string' && d.def.trim()) || (allowImageOnly && typeof d.image === 'string' && d.image.trim());
    })).slice(0, Math.max(1, Math.min(8, Math.floor(Number(roundSize)) || 8))).map((item, i) => {
      const parsedTrans = activeTargetLang ? gameGlossaryTranslationParts(item.translations ? item.translations[activeTargetLang] : null) : { term: '', definition: '', transliteration: '' };
      return {
        id: 'match-' + i,
        term: item.term,
        def: typeof item.def === 'string' ? item.def : '',
        image: typeof item.image === 'string' ? item.image.trim() : '',
        translations: item.translations || null,
        description: matchingImageDescription(item) || (typeof item.def === 'string' && item.def.trim()) || (t('games.matching.image_clue') || 'Image clue'),
        credit: item.imageAttribution ? [item.imageAttribution.set, item.imageAttribution.author, item.imageAttribution.license].filter(value => typeof value === 'string' && value.trim()).join(' · ') : '',
        transTerm: parsedTrans.term || '',
        transLit: parsedTrans.transliteration || '',
        transRtl: parsedTrans.term ? gameScriptIsRtl(gameScriptOf(parsedTrans.term)) : false,
        transHasVowels: matchingHasVowelMarks(parsedTrans.term || '')
      };
    });
    originalRoundRef.current = validItems;
    checkedRef.current = false;
    vocabulary.reset();
    setIsPracticeRound(false);
    setItems(validItems);
    setRightCol(shuffleDefinitions(validItems));
    setConnections([]);
    setIsChecked(false);
    setSnapTarget(null);
    setKeyboardSelectedTerm(null);
    setAnnouncement('');
  }, [data, roundSize, clueMode, activeTargetLang]);
  useEffect(() => {
    if (isChecked) { if (scrollRef.current) scrollRef.current.scrollTop = 0; return; }
    if (focusRoundRef.current) {
      focusRoundRef.current = false;
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      matchingDialogRef.current?.querySelector('[data-help-key="matching_term_item"]')?.focus();
    }
  }, [items, isChecked]);
  // A clue image, text size change or rotation can move a connection after
  // React measured it. Observe both ends without adding a second scroll area.
  const [, redrawConnections] = React.useReducer(value => value + 1, 0);
  useEffect(() => {
    if (!connections.length || !canvasRef.current || typeof ResizeObserver === 'undefined') return;
    const resize = new ResizeObserver(() => redrawConnections());
    resize.observe(canvasRef.current);
    canvasRef.current.querySelectorAll('[data-match-row]').forEach(row => resize.observe(row));
    return () => resize.disconnect();
  }, [connections.length, items, rightCol]);
  const getDotPos = (element) => {
      if (!element || !canvasRef.current) return { x: 0, y: 0 };
      const rect = element.getBoundingClientRect();
      const canvasRect = canvasRef.current.getBoundingClientRect();
      return {
          x: rect.left - canvasRect.left + rect.width / 2,
          y: rect.top - canvasRect.top + rect.height / 2
      };
  };
  const focusCard = dot => dot?.parentElement?.querySelector('[data-help-key]')?.focus();
  const clearSelection = () => {
      focusCard(termRefs.current[keyboardSelectedTerm]);
      setKeyboardSelectedTerm(null);
      setAnnouncement(t('matching.aria_selection_cancelled'));
  };
  const selectTerm = (item, keyboard = false) => {
      if (isChecked) return;
      if (keyboardSelectedTerm === item.id) { clearSelection(); return; }
      setKeyboardSelectedTerm(item.id);
      setAnnouncement(t('matching.aria_term_selected') + ' ' + item.term);
      readMatchingSelection(item.term, baseLang !== 'English' ? baseLang : '');
      if (playSound) playSound('click');
      if (keyboard) {
          const clue = rightCol.find(def => !connections.some(pair => pair.defId === def.id)) || rightCol[0];
          focusCard(defRefs.current[clue?.id]);
      }
  };
  const connect = (termId, defId, keyboard = false) => {
      const filtered = connections.filter(c => c.termId !== termId && c.defId !== defId);
      const next = [...filtered, { termId, defId, status: 'pending' }];
      setConnections(next);
      setKeyboardSelectedTerm(null);
      const word = items.find(item => item.id === termId);
      const clue = rightCol.find(def => def.id === defId);
      setAnnouncement(t('matching.aria_connected') + ' ' + word?.term + ' · ' + clue?.text);
      if (playSound) playSound('click');
      if (keyboard) {
          const open = items.find(item => !next.some(pair => pair.termId === item.id));
          if (open) focusCard(termRefs.current[open.id]);
          else matchingDialogRef.current?.querySelector('[data-help-key="matching_check_btn"]')?.focus();
      }
  };
  const selectClue = (def, keyboard = false) => {
      if (isChecked) return;
      readMatchingSelection(def.text, def.targetLang || (baseLang !== 'English' ? baseLang : ''));
      if (keyboardSelectedTerm) connect(keyboardSelectedTerm, def.id, keyboard);
      else setAnnouncement(t('matching.aria_select_first'));
  };
  const activate = (e, select, item) => {
      if (isChecked || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!e.repeat) select(item, true);
      }
  };
  const pairedWith = (id, fromWord) => {
      const link = connections.find(pair => (fromWord ? pair.termId : pair.defId) === id);
      if (!link) return undefined;
      const label = fromWord ? rightCol.find(d => d.id === link.defId)?.text : items.find(i => i.id === link.termId)?.term;
      return gameMessage(t, 'games.progress.paired_with', 'Paired with') + ' ' + label;
  };
  const handleMouseDown = (e, termId) => {
      if (isChecked) return;
      e.preventDefault();
      dragCleanupRef.current?.();
      const startPos = getDotPos(termRefs.current[termId]);
      // Replace the previous link only after a valid drop. Cancelling a
      // drag must leave the learner's previous answer intact.
      setTempLine({
          termId,
          start: startPos,
          end: startPos
      });
      const onMove = (ev) => {
          if (!canvasRef.current) return;
          const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
          const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
          const canvasRect = canvasRef.current.getBoundingClientRect();
          const rawX = clientX - canvasRect.left;
          const rawY = clientY - canvasRect.top;
          let foundSnap = null;
          let minDist = 50;
          Object.entries(defRefs.current).forEach(([defId, element]) => {
              if (!element) return;
              const dotPos = getDotPos(element);
              const dist = Math.hypot(rawX - dotPos.x, rawY - dotPos.y);
              if (dist < minDist) {
                  minDist = dist;
                  foundSnap = { id: defId, x: dotPos.x, y: dotPos.y };
              }
          });
          if (foundSnap) {
              setSnapTarget(foundSnap.id);
              setTempLine(prev => ({
                  ...prev,
                  end: { x: foundSnap.x, y: foundSnap.y }
              }));
          } else {
              setSnapTarget(null);
              setTempLine(prev => ({
                  ...prev,
                  end: { x: rawX, y: rawY }
              }));
          }
      };
      const onUp = (ev) => {
          dragCleanupRef.current?.();
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          window.removeEventListener('touchmove', onMove);
          window.removeEventListener('touchend', onUp);
          const clientX = ev.changedTouches ? ev.changedTouches[0].clientX : ev.clientX;
          const clientY = ev.changedTouches ? ev.changedTouches[0].clientY : ev.clientY;
          let hitDefId = null;
          Object.entries(defRefs.current).forEach(([defId, element]) => {
              if (!element) return;
              const rect = element.getBoundingClientRect();
              const dist = Math.hypot(clientX - (rect.left + rect.width/2), clientY - (rect.top + rect.height/2));
              if (dist < 50) {
                  hitDefId = defId;
              }
          });
          if (hitDefId) connect(termId, hitDefId);
          setTempLine(null);
          setSnapTarget(null);
          setKeyboardSelectedTerm(null);
      };
      const cancelDrag = () => { cleanup(); setTempLine(null); setSnapTarget(null); };
      const cleanup = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          window.removeEventListener('touchmove', onMove);
          window.removeEventListener('touchend', onUp);
          window.removeEventListener('touchcancel', cancelDrag);
          dragCleanupRef.current = null;
      };
      dragCleanupRef.current = cleanup;
      window.addEventListener('touchcancel', cancelDrag);
      window.addEventListener('mousemove', onMove, { passive: false });
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('touchend', onUp);
  };
  const matchesMatchingClue = (item, clue) => {
      if (clue.kind === 'target-lang' || activeTargetLang) {
          const lang = clue.targetLang || activeTargetLang;
          const parsed = gameGlossaryTranslationParts(item.translations ? item.translations[lang] : null);
          return (parsed.term || item.transTerm) === clue.text;
      }
      if ((clue.kind === 'picture' || clueMode === 'pictures' || clueMode === 'smart') && clue.image) return item.image === clue.image;
      return item.def === clue.text;
  };
  const isCorrectConnection = (connection) => {
      const term = items.find(item => item.id === connection.termId);
      const definition = rightCol.find(item => item.id === connection.defId);
      return !!term && !!definition && items.some(item => item.term === term.term && matchesMatchingClue(item, definition));
  };
  // Reserve correct meanings first. Each mistaken line can then account for
  // only one remaining clue, including when several rows share a term.
  const remaining = items.slice();
  const matches = new Map();
  const linked = connections.map(link => ({
      term: items.find(item => item.id === link.termId),
      clue: rightCol.find(item => item.id === link.defId),
      correct: isCorrectConnection(link)
  })).filter(link => link.term && link.clue);
  const assign = (link, index) => {
      if (index < 0) return;
      const [item] = remaining.splice(index, 1);
      matches.set(item, link);
  };
  linked.filter(link => link.correct).forEach(link => assign(link, remaining.findIndex(item =>
      item.term === link.term.term && matchesMatchingClue(item, link.clue))));
  linked.filter(link => !link.correct).forEach(link => assign(link, remaining.includes(link.term)
      ? remaining.indexOf(link.term) : remaining.findIndex(item => item.term === link.term.term)));
  const practiceItems = items.filter(item => !matches.get(item)?.correct);
  const checkAnswers = () => {
      if (isChecked || !items.length || !connections.length || checkedRef.current) return;
      checkedRef.current = true;
      dragCleanupRef.current?.();
      setTempLine(null);
      setSnapTarget(null);
      setKeyboardSelectedTerm(null);
      setIsChecked(true);
      const correctCount = items.length - practiceItems.length;
      const isPerfect = correctCount === items.length;
      const earnedPoints = correctCount * 25;
      const { progress } = vocabulary.check(originalRoundRef.current.length, items.map(item => ({
          item, attempted: matches.has(item), correct: !!matches.get(item)?.correct, points: 25
      })));
      if (onScoreUpdate && isPerfect) onScoreUpdate(progress.points, "Matching Worksheet Complete");
      if (playSound) playSound(isPerfect ? 'correct' : 'incorrect');
      if (onGameComplete) onGameComplete('matching', {
          score: earnedPoints, correctMatches: correctCount, totalPairs: items.length,
          isPerfect, roundProgress: progress
      });
  };
  const startMatchingRound = (round, practice = false) => {
      focusRoundRef.current = true;
      checkedRef.current = false;
      if (!practice) vocabulary.reset();
      setItems(round.slice());
      setIsPracticeRound(practice);
      dragCleanupRef.current?.();
      setTempLine(null);
      setSnapTarget(null);
      setConnections([]);
      setIsChecked(false);
      setKeyboardSelectedTerm(null);
      setRightCol(shuffleDefinitions(round));
      setAnnouncement(practice ? gameMessage(t, 'games.review.practice_round', 'Practice round') : gameMessage(t, 'games.review.full_round', 'Full round restarted'));
  };
  const reset = () => startMatchingRound(originalRoundRef.current);
  return (
    <div ref={matchingDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="matching-game-title" className={`allo-glossary-print-dialog glossary-matching-dialog fixed inset-0 z-[260] bg-slate-50 flex flex-col overflow-hidden${useReducedMotion() ? '' : ' animate-in motion-reduce:animate-none fade-in duration-300'}`}>
        <GlossaryPrintStyles />
        <section className="glossary-matching-sheet">
            <h2>{t('matching.print_title')}</h2>
            <p>{t('matching.print_name')}: ____________________ &nbsp; {t('matching.print_date')}: ______________</p>
            <p>{activeTargetLang ? gameMessage(t, 'matching.language_print_instructions', 'Write the letter of the matching translation beside each word.') : ((clueMode === 'pictures' || clueMode === 'smart' || clueMode === 'mixed') ? gameMessage(t, 'matching.picture_print_instructions', 'Write the letter of the matching picture or definition beside each word.') : t('matching.print_instructions'))}</p>
            <table><tbody>{items.map((item, index) => <tr key={item.id}>
                <td><strong lang={baseLang !== 'English' ? gameBcp47(baseLang) : undefined}>{index + 1}. {item.term}</strong> <span>_____</span></td>
                <td><strong>{String.fromCharCode(65 + index)}.</strong> {rightCol[index] && <MatchingClue clue={rightCol[index]} pictureMode={clueMode === 'pictures'} targetLang={activeTargetLang} mixedMode={clueMode === 'mixed'} showVowelMarks={showVowelMarks} showTransliteration={showTransliteration} t={t} />}</td>
            </tr>)}</tbody></table>
        </section>
        <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
        <div data-match-heading className="bg-white border-b border-slate-200 px-3 py-1 flex flex-wrap justify-between items-center gap-1 shadow-sm no-print z-20 relative">
            <div>
                 <h3 id="matching-game-title" className="font-bold text-lg flex items-center gap-2 text-indigo-900">
                     <GitMerge size={20} className="text-orange-700"/> {t('matching.title')}
                 </h3>
                 {isPracticeRound && <p className="mt-1 text-xs font-bold text-amber-800" data-game-practice-round>{gameMessage(t, 'games.review.practice_round', 'Practice round')} · <bdi dir="ltr">{items.length}/{originalRoundRef.current.length}</bdi> {gameMessage(t, 'matching.pairs', 'pairs')}</p>}
            </div>
            <div data-match-actions className="flex flex-wrap justify-end items-center gap-1">
                <button type="button" onClick={() => printGlossarySheet(matchingDialogRef.current, glossarySheetPrintLabels(t, t('matching.print_title') || t('games.matching_title') || 'Matching'))} data-help-key="matching_print_btn" disabled={!items.length} className="min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-700 rounded-full focus:ring-2 focus:ring-indigo-500">
                    <Printer size={17} aria-hidden="true" /> <span className="sr-only sm:not-sr-only">{t('common.print')}</span>
                </button>
                <button
                    type="button"
                    onClick={toggleAudioHints}
                    aria-pressed={audioHintsEnabled}
                    aria-label={`${t('a11y.read_aloud') || 'Read aloud'}: ${audioHintsEnabled ? 'on' : 'off'}`}
                    className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${audioHintsEnabled ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 allo-ghov-soft'}`}
                    title={audioHintsEnabled ? _alloW2DT("games.ui.audio_hints_on", "Audio hints on") : _alloW2DT("games.ui.audio_hints_off", "Audio hints off")}
                    data-help-key="matching_audio_hints"
                >
                    <Volume2 size={14} aria-hidden="true" />
                    <span className="hidden sm:inline">{t('a11y.read_aloud') || 'Audio hints'}</span>
                    <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${audioHintsEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                </button>
                <button type="button"
                    onClick={reset}
                    className="min-h-11 flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-indigo-600 allo-ghov-tint rounded-full transition-colors"
                    title={t('matching.reset_aria')}
                    aria-label={t('matching.reset_aria')}
                    data-help-key="matching_reset_btn"
                >
                    <RefreshCw size={17}/> <span className="sr-only sm:not-sr-only">{t('memory.reset') || 'Reset'}</span>
                </button>
                <GameReadingSettingsButton className="text-slate-600 allo-ghov-soft focus-visible:ring-indigo-500" />
                <button
                    ref={matchingCloseRef}
                    type="button"
                    onClick={onClose}
                    className="min-w-11 min-h-11 inline-flex items-center justify-center allo-ghov-soft rounded-full text-slate-600 transition-colors focus:ring-2 focus:ring-indigo-500"
                    title={t('common.close')}
                    aria-label={t('matching.close_aria')}
                >
                    <X size={18}/>
                </button>
            </div>
        </div>
        <div
            ref={scrollRef}
            data-match-scroll className="flex-grow min-h-0 overflow-y-auto relative touch-pan-y bg-white"
        >
        {isChecked && (
          <div className="max-w-3xl mx-auto px-3 pb-2">
            {items.length > 0 && vocabulary.summary?.correct === vocabulary.summary?.total && !useReducedMotion() && <ConfettiExplosion />}
            <GameReviewScreen
              score={vocabulary.summary?.points || 0}
              title={t('matching.title') || "Matching"}
              vocabulary={vocabulary.summary}
              items={items.map(item => {
                  const match = matches.get(item);
                  const expectedClue = clueMode === 'mixed' ? rightCol.find(c => c.id === item.id) : null;
                  const mixedTarget = expectedClue && expectedClue.kind === 'target-lang'
                      ? [showVowelMarks ? expectedClue.text : matchingStripVowelMarks(expectedClue.text), showTransliteration && expectedClue.transliteration ? `(${expectedClue.transliteration})` : '', item.def].filter(Boolean).join(' · ')
                      : '';
                  const meaning = activeTargetLang
                      ? [showVowelMarks ? item.transTerm : matchingStripVowelMarks(item.transTerm), showTransliteration && item.transLit ? `(${item.transLit})` : '', item.def].filter(Boolean).join(' · ')
                      : (mixedTarget || item.def || item.description);
                  return {
                      label: item.term,
                      detail: match && !match.correct ? gameMessage(t, 'games.progress.meaning', 'Meaning') + ' · ' + meaning : meaning,
                      status: match ? (match.correct ? 'correct' : 'incorrect') : 'unanswered',
                      note: !match ? gameMessage(t, 'games.review.unanswered', 'Not answered') :
                          !match.correct ? gameMessage(t, 'games.progress.your_match', 'Your match') + ' · ' + match.clue.text : undefined
                  };
              })}
              onPlayAgain={reset}
              playAgainLabel={isPracticeRound ? gameMessage(t, 'matching.restart_all', 'Restart all pairs') : undefined}
              onPractice={() => startMatchingRound(practiceItems, true)}
              practiceCount={practiceItems.length}
              focusOnMount
              onClose={onClose}
              t={t}
            />
          </div>
        )}

          <div data-match-setup style={isChecked ? { display: 'none' } : undefined} className="max-w-4xl mx-auto pt-3 px-3 no-print">
                 <p className="text-xs text-slate-600">{activeTargetLang ? gameMessage(t, 'matching.language_instructions', 'Choose a word, then match it with its translation.') : (clueMode === 'mixed' ? gameMessage(t, 'matching.mixed_instructions', 'Match each word with its definition, picture, or translation clue.') : ((clueMode === 'pictures' || clueMode === 'smart') ? gameMessage(t, 'matching.picture_instructions', 'Choose a word, then its picture. Words without pictures use definitions.') : gameMessage(t, 'games.progress.match_instructions', t('matching.instructions'))))}</p>
                 <div className="flex flex-wrap items-center gap-2 mt-2">
                     <label className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700">
                         {gameMessage(t, 'matching.match_with', 'Match words with')}
                         <select aria-label={gameMessage(t, 'matching.match_with', 'Match words with')} aria-describedby="matching-mode-help" value={clueMode} onChange={event => { userPickedModeRef.current = true; setClueMode(event.target.value); }} className="min-h-11 max-w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-slate-900">
                             <option value="definitions">{gameMessage(t, 'matching.definitions', 'Definitions')}</option>
                             <option value="pictures">{gameMessage(t, 'matching.pictures', 'Pictures')}</option>
                             <option value="smart">{gameMessage(t, 'matching.mode_smart', 'Smart (Pictures & Definitions)')}</option>
                             <option value="mixed">{gameMessage(t, 'matching.mode_mixed', 'Mixed Challenge')}</option>
                             {availableLangs.map(lang => <option key={lang} value={'lang:' + lang}>{gameLanguageLabel(t, lang)}</option>)}
                         </select>
                     </label>
                     {(activeTargetLang || clueMode === 'mixed') && rightCol.some(clue => clue.hasVowels) && (
                         <button
                             type="button"
                             onClick={() => setShowVowelMarks(v => !v)}
                             aria-pressed={showVowelMarks}
                             data-matching-vowel-marks-toggle="1"
                             className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors focus:ring-2 focus:ring-indigo-500 ${showVowelMarks ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}
                         >
                             {showVowelMarks ? gameMessage(t, 'glossary.vowel_marks_on', 'Vowel marks: On') : gameMessage(t, 'glossary.vowel_marks_off', 'Vowel marks: Off')}
                         </button>
                     )}
                     {(activeTargetLang || clueMode === 'mixed') && rightCol.some(clue => clue.transliteration) && (
                         <button
                             type="button"
                             onClick={() => setShowTransliteration(v => !v)}
                             aria-pressed={showTransliteration}
                             data-matching-transliteration-toggle="1"
                             className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors focus:ring-2 focus:ring-indigo-500 ${showTransliteration ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}
                         >
                             {showTransliteration ? gameMessage(t, 'glossary.transliteration_on', 'Transliteration: On') : gameMessage(t, 'glossary.transliteration_off', 'Transliteration: Off')}
                         </button>
                     )}
                 </div>
                 <p id="matching-mode-help" className="text-xs text-slate-600 mt-1">{gameMessage(t, 'matching.mode_help', 'Changing this starts a new round.')}</p>
                 {clueMode === 'pictures' && <p className="text-xs text-slate-600 mt-1" role="status">{gameMessage(t, 'matching.pictures', 'Pictures')}: {items.filter(item => item.image).length}/{items.length}. {gameMessage(t, 'matching.picture_fallback', 'Missing or unavailable pictures use text clues.')}</p>}
          </div>
          <div
            data-match-grid style={isChecked ? { display: 'none' } : undefined} className="relative min-h-full p-3 sm:p-8"
            >
                <div className="hidden print:block mb-8 text-center">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">{t('matching.print_title')}</h2>
                    <div className="flex justify-between text-sm border-b-2 border-slate-800 pb-2 mb-4">
                        <span>{t('matching.print_name')}: _______________________</span>
                        <span>{t('matching.print_date')}: _______________________</span>
                        <span>{t('matching.print_score')}: _______ / {items.length * 25}</span>
                    </div>
                    <p className="text-sm text-slate-600 italic">{t('matching.print_instructions')}</p>
                </div>
                <div
                    ref={canvasRef}
                    className="max-w-4xl mx-auto relative min-h-[600px]"
                >
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 print:hidden">
                        <defs>
                            <filter id="matching-glow" x="-50%" y="-50%" width="200%" height="200%">
                                <feGaussianBlur stdDeviation="2" result="blur"/>
                                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                            </filter>
                        </defs>
                        {connections.map((conn) => {
                            const start = getDotPos(termRefs.current[conn.termId]);
                            const end = getDotPos(defRefs.current[conn.defId]);
                            let color = "#6366f1";
                            if (isChecked) {
                                color = isCorrectConnection(conn) ? "#22c55e" : "#ef4444";
                            }
                            const isCorrect = isChecked && isCorrectConnection(conn);
                            const isIncorrect = isChecked && !isCorrectConnection(conn);
                            const midX = (start.x + end.x) / 2;
                            const midY = (start.y + end.y) / 2;
                            return (
                                <g key={`${conn.termId}-${conn.defId}`}>
                                    <line
                                        x1={start.x} y1={start.y}
                                        x2={end.x} y2={end.y}
                                        stroke={color}
                                        strokeWidth={isCorrect ? "4" : "3"}
                                        strokeLinecap="round"
                                        strokeDasharray={isIncorrect ? "8,4" : "none"}
                                        opacity={isIncorrect ? "0.75" : "1"}
                                        filter={isCorrect ? "url(#matching-glow)" : undefined}
                                    />
                                    {isCorrect && (
                                        <g>
                                            <circle cx={midX} cy={midY} r="11" fill="#22c55e" opacity="0.15"/>
                                            <text x={midX} y={midY + 5} textAnchor="middle" fill="#16a34a" fontSize="18" fontWeight="bold" aria-hidden="true">✓</text>
                                        </g>
                                    )}
                                    {isIncorrect && (
                                        <g>
                                            <circle cx={midX} cy={midY} r="11" fill="#ef4444" opacity="0.15"/>
                                            <text x={midX} y={midY + 5} textAnchor="middle" fill="#dc2626" fontSize="16" fontWeight="bold" aria-hidden="true">✗</text>
                                        </g>
                                    )}
                                </g>
                            );
                        })}
                        {(tempLine) && (
                            <line
                                x1={tempLine.start.x} y1={tempLine.start.y}
                                x2={tempLine.end.x} y2={tempLine.end.y}
                                stroke={snapTarget ? "#22c55e" : "#6366f1"}
                                strokeWidth="3"
                                strokeDasharray="6,4"
                                strokeLinecap="round"
                                style={!useReducedMotion() ? { animation: 'dashflow 0.6s linear infinite' } : undefined}
                            />
                        )}
                    </svg>
                    {items.length === 0 && <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">{gameMessage(t, 'games.matching.empty', 'Add glossary terms and definitions to play Matching.')}</p>}
                    <div className="flex justify-between gap-3 sm:gap-12 h-full">
                        <div className="w-2/5 sm:w-1/3 min-w-0 space-y-6">
                            {items.map((item) => {
                                const tallRow = clueMode === 'pictures' || ((clueMode === 'smart' || clueMode === 'mixed') && rightCol.some(c => c.image));
                                return (
                                <div key={item.id} data-match-row={tallRow ? 'picture' : 'term'} className={`flex items-center justify-between ${tallRow ? 'h-44' : 'h-28 sm:h-24'} group relative z-20`}>
                                    <div
                                        onClick={() => selectTerm(item)}
                                        onKeyDown={e => activate(e, selectTerm, item)}
                                        aria-description={pairedWith(item.id, true)}
                                        tabIndex={isChecked ? -1 : 0}
                                        aria-disabled={isChecked || undefined}
                                        role="button"
                                        aria-label={`${t('matching.select_term_aria')}: ${item.term}`}
                                        aria-pressed={keyboardSelectedTerm === item.id}
                                        data-matching-selected={keyboardSelectedTerm === item.id ? 'true' : undefined}
                                        className={`bg-indigo-50 border-2 border-indigo-100 p-3 rounded-lg w-full shadow-sm text-sm font-bold text-indigo-900 flex items-center justify-center text-center h-full break-words overflow-y-auto print:border-slate-300 print:bg-white print:text-black select-none cursor-pointer hover:bg-indigo-100 focus:ring-2 focus:ring-indigo-400 transition-all ${keyboardSelectedTerm === item.id ? 'ring-4 ring-yellow-200 border-yellow-400 bg-yellow-50' : ''}`}
                                        data-help-key="matching_term_item"
                                    >
                                        <span>{item.term}</span>
                                    </div>
                                    <div
                                        ref={el => termRefs.current[item.id] = el}
                                        onMouseDown={(e) => handleMouseDown(e, item.id)}
                                        onTouchStart={(e) => handleMouseDown(e, item.id)}
                                        data-match-dot aria-hidden="true"
                                        className={`w-6 h-6 shrink-0 bg-white border-4 rounded-full cursor-pointer touch-none hover:scale-110 transition-transform ms-1 sm:ms-4 print:bg-black print:border-black print:w-4 print:h-4 print:scale-100 focus:ring-4 focus:ring-indigo-300 ${
                                            (tempLine && tempLine.termId === item.id) || keyboardSelectedTerm === item.id
                                            ? 'border-yellow-500 ring-4 ring-yellow-200 scale-110 animate-pulse motion-reduce:animate-none'
                                            : 'border-indigo-300'
                                        }`}
                                    ></div>
                                </div>
                                );
                            })}
                        </div>
                        <div className="w-3/5 sm:w-2/3 min-w-0 space-y-6">
                            {rightCol.map((def) => {
                                const tallRow = clueMode === 'pictures' || ((clueMode === 'smart' || clueMode === 'mixed') && rightCol.some(c => c.image));
                                return (
                                <div key={def.id} data-match-row={def.image ? 'picture' : 'clue'} className={`flex items-center justify-between ${tallRow ? 'h-44' : 'h-28 sm:h-24'} relative z-20`}>
                                    <div
                                        data-id={def.id}
                                        ref={el => defRefs.current[def.id] = el}
                                        data-match-dot aria-hidden="true"
                                        className={`def-dot w-6 h-6 shrink-0 bg-white border-4 rounded-full cursor-pointer transition-all me-1 sm:me-4 print:bg-black print:border-black print:w-4 print:h-4 focus:ring-4 focus:ring-indigo-300 ${snapTarget === def.id ? 'border-green-500 scale-125 bg-green-50' : 'border-slate-300 hover:border-slate-500'}`}
                                    ></div>
                                    <div
                                        onClick={() => selectClue(def)}
                                        onKeyDown={e => activate(e, selectClue, def)}
                                        aria-description={pairedWith(def.id, false)}
                                        tabIndex={isChecked ? -1 : 0}
                                        aria-disabled={isChecked || undefined}
                                        role="button"
                                        aria-label={`${(clueMode === 'pictures' || def.kind === 'picture') && def.image ? gameMessage(t, 'matching.connect_picture_aria', 'Connect to picture') : t('matching.connect_def_aria')}: ${def.text}`}
                                        className={`bg-white border border-slate-400 p-3 rounded-lg w-full shadow-sm text-sm text-slate-700 flex items-center h-full break-words overflow-y-auto leading-snug print:border-slate-300 print:bg-white print:text-black select-none cursor-pointer hover:bg-slate-50 focus:ring-2 focus:ring-indigo-400 transition-colors ${keyboardSelectedTerm ? 'hover:border-indigo-300 hover:shadow-md' : ''}`}
                                        data-help-key="matching_def_item"
                                    >
                                        <MatchingClue clue={def} pictureMode={clueMode === 'pictures'} targetLang={activeTargetLang} mixedMode={clueMode === 'mixed'} showVowelMarks={showVowelMarks} showTransliteration={showTransliteration} t={t} />
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div data-match-footer hidden={isChecked} style={isChecked ? { display: 'none' } : undefined} className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 no-print z-30">
             <div className="flex-1 min-w-0 max-w-md">
                 {keyboardSelectedTerm && <div data-match-choice>
                     {gameMessage(t, 'games.progress.selected', 'Selected')} · <bdi>{items.find(item => item.id === keyboardSelectedTerm)?.term}</bdi>
                 </div>}
                 {!isChecked && items.length > 0 && (
                     <div className="flex items-center gap-2">
                         <div className="h-1.5 flex-grow rounded-full bg-slate-200 overflow-hidden">
                             <div
                                 className={`h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 ${!useReducedMotion() ? 'transition-all duration-500 ease-out' : ''}`}
                                 style={{ width: `${Math.min(100, (connections.length / items.length) * 100)}%` }}
                                 role="progressbar"
                                 aria-label={gameMessage(t, 'matching.pairs', 'Pairs')}
                                 aria-valuemin={0}
                                 aria-valuemax={items.length}
                                 aria-valuenow={connections.length}
                             />
                         </div>
                         <span className="text-xs font-bold uppercase tracking-wider text-slate-600 tabular-nums"><bdi dir="ltr">{connections.length}/{items.length}</bdi></span>
                     </div>
                 )}
             </div>
             <button type="button"
                 aria-label={t('common.check_answers')}
                onClick={checkAnswers}
                disabled={isChecked || connections.length === 0}
                className={`bg-gradient-to-br from-indigo-600 to-indigo-700 hover:shadow-indigo-500/50 text-white font-bold py-2.5 px-6 rounded-full shadow-lg shadow-indigo-500/30 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none transition-all active:scale-95 flex items-center gap-2 ${!isChecked && items.length > 0 && connections.length === items.length ? 'scale-105 ring-2 ring-indigo-300' : ''}`}
                data-help-key="matching_check_btn"
             >
                 <CheckCircle2 size={18}/> {t('matching.check_answers')}
             </button>
        </div>
    </div>
  );
});
const TIMELINE_PASTEL_COLORS = [
  'bg-blue-50 border-blue-200 hover:border-blue-300 text-blue-900',
  'bg-emerald-50 border-emerald-200 hover:border-emerald-300 text-emerald-900',
  'bg-amber-50 border-amber-200 hover:border-amber-300 text-amber-900',
  'bg-purple-50 border-purple-200 hover:border-purple-300 text-purple-900',
  'bg-pink-50 border-pink-200 hover:border-pink-300 text-pink-900',
  'bg-cyan-50 border-cyan-200 hover:border-cyan-300 text-cyan-900',
  'bg-rose-50 border-rose-200 hover:border-rose-300 text-rose-900',
  'bg-indigo-50 border-indigo-200 hover:border-indigo-300 text-indigo-900',
  'bg-teal-50 border-teal-200 hover:border-teal-300 text-teal-900',
  'bg-lime-50 border-lime-200 hover:border-lime-300 text-lime-900',
  'bg-fuchsia-50 border-fuchsia-200 hover:border-fuchsia-300 text-fuchsia-900',
  'bg-violet-50 border-violet-200 hover:border-violet-300 text-violet-900',
  'bg-sky-50 border-sky-200 hover:border-sky-300 text-sky-900',
  'bg-orange-50 border-orange-200 hover:border-orange-300 text-orange-900',
  'bg-green-50 border-green-200 hover:border-green-300 text-green-900',
  'bg-red-50 border-red-200 hover:border-red-300 text-red-900'
];
// "N pts" label; the default games context echoes a missing key, so fall back on that too.
const gamePointsLabel = (t, n) => {
  const s = t('games.points_value', { score: n });
  return s && s !== 'games.points_value' ? s : `${n} pts`;
};
const normalizeSequenceStepReasons = (raw) => {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  Object.keys(raw).forEach((k) => {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
    if (typeof raw[k] === 'string') {
      const clipped = raw[k].slice(0, 500);
      if (clipped.trim()) out[String(k)] = clipped;
    }
  });
  return out;
};
const _resolveSequenceRefIndex = (ref, rawIdToIdx, canonicalIdToIdx, n) => {
  if (typeof ref === 'number' && Number.isInteger(ref) && ref >= 0 && ref < n) return ref;
  if (typeof ref === 'string') {
    const trimmed = ref.trim();
    if (!trimmed) return -1;
    if (canonicalIdToIdx.has(trimmed)) return canonicalIdToIdx.get(trimmed);
    if (rawIdToIdx.has(trimmed)) return rawIdToIdx.get(trimmed);
    if (/^\d+$/.test(trimmed)) {
      const num = parseInt(trimmed, 10);
      if (num >= 0 && num < n) return num;
    }
  }
  return -1;
};
const normalizeSequenceStructureType = (rawType, rawItems, rawData) => {
  const cleaned = String(rawType || '').trim().toLowerCase();
  if (cleaned === 'cycle' || cleaned === 'cyclic') return 'cycle';
  if (cleaned === 'branching' || cleaned === 'branch' || cleaned === 'branched' || cleaned === 'parallel' || cleaned === 'decision') return 'branching';
  if (cleaned === 'linear') return 'linear';
  const list = Array.isArray(rawItems) ? rawItems : [];
  if (list.length === 0) return 'linear';
  const n = list.length;
  const rawIdToIdx = new Map();
  const canonicalIdToIdx = new Map();
  list.forEach((it, i) => {
    const rawId = it && typeof it === 'object' && typeof (it.id ?? it.stepId) === 'string' ? String(it.id ?? it.stepId).trim() : '';
    if (rawId && !rawIdToIdx.has(rawId)) rawIdToIdx.set(rawId, i);
    canonicalIdToIdx.set(rawId || `evt-${i}`, i);
  });
  let hasBranchMeta = false;
  let hasWrapBack = false;
  let hasNonLinearEdge = false;
  list.forEach((it, i) => {
    if (!it || typeof it !== 'object') return;
    if (typeof (it.branchGroup ?? it.parallelGroup) === 'string' && String(it.branchGroup ?? it.parallelGroup).trim()) hasBranchMeta = true;
    if (typeof (it.branchLabel ?? it.branchCondition ?? it.condition) === 'string' && String(it.branchLabel ?? it.branchCondition ?? it.condition).trim()) hasBranchMeta = true;
    if (Array.isArray(it.parallelWith) && it.parallelWith.length > 0) hasBranchMeta = true;
    if (Array.isArray(it.dependsOn) && it.dependsOn.length > 0) hasBranchMeta = true;
    if (Array.isArray(it.prevStepIds) && it.prevStepIds.length > 0) hasBranchMeta = true;
    const rawNext = Array.isArray(it.nextStepIds) ? it.nextStepIds : (Array.isArray(it.nextSteps) ? it.nextSteps : null);
    if (rawNext && rawNext.length > 0) {
      const targets = [...new Set(rawNext
        .map(ref => _resolveSequenceRefIndex(ref, rawIdToIdx, canonicalIdToIdx, n))
        .filter(idx => idx >= 0 && idx !== i))];
      if (targets.length > 1) hasNonLinearEdge = true;
      else if (targets.length === 1) {
        if (i === n - 1 && targets[0] === 0 && n >= 2) hasWrapBack = true;
        else if (targets[0] !== i + 1) hasNonLinearEdge = true;
      }
    }
  });
  if (hasBranchMeta || hasNonLinearEdge) return 'branching';
  if ((rawData && typeof rawData === 'object' && (rawData.isCycle === true || rawData.cyclesBack === true)) || hasWrapBack) return 'cycle';
  return 'linear';
};
const createTimelineDerangement = (arr) => {
  const n = arr.length;
  if (n <= 1) return arr;
  let attempts = 0;
  const maxAttempts = 100;
  while (attempts < maxAttempts) {
    const next = [...arr];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (next.every((item, idx) => item.originalIndex !== idx)) return next;
    attempts++;
  }
  const rotated = [...arr];
  const first = rotated.shift();
  rotated.push(first);
  return rotated;
};
const normalizeTimelineData = (data, fallbackLabel) => {
  if (!data) return { itemsArray: [], label: fallbackLabel, labelEn: '', structureType: 'linear' };
  if (Array.isArray(data)) {
    return {
      itemsArray: data,
      label: fallbackLabel,
      labelEn: '',
      structureType: normalizeSequenceStructureType('', data, null),
    };
  }
  const itemsArray = Array.isArray(data.items)
    ? data.items
    : (Array.isArray(data.steps) ? data.steps : []);
  return {
    itemsArray,
    label: data.progressionLabel || fallbackLabel,
    labelEn: data.progressionLabel_en || '',
    structureType: normalizeSequenceStructureType(data.structureType, itemsArray, data),
  };
};
const indexTimelineItems = (itemsArray) => {
  const list = Array.isArray(itemsArray) ? itemsArray : [];
  const n = list.length;
  const usedIds = new Set();
  const rawIdToIdx = new Map();
  const canonicalIdToIdx = new Map();
  const canonicalIds = list.map((item, i) => {
    const rawId = item && typeof item === 'object' && typeof (item.id ?? item.stepId) === 'string'
      ? String(item.id ?? item.stepId).trim()
      : '';
    if (rawId && !rawIdToIdx.has(rawId)) rawIdToIdx.set(rawId, i);
    let cid = rawId || `evt-${i}`;
    if (usedIds.has(cid)) cid = `${cid}-${i}`;
    usedIds.add(cid);
    canonicalIdToIdx.set(cid, i);
    return cid;
  });
  const indexed = list.map((rawItem, i) => {
    const item = rawItem && typeof rawItem === 'object' ? rawItem : { event: String(rawItem ?? '') };
    const resolveList = (arr) => {
      if (!Array.isArray(arr)) return [];
      const seen = new Set();
      const out = [];
      arr.forEach((ref) => {
        const targetIdx = _resolveSequenceRefIndex(ref, rawIdToIdx, canonicalIdToIdx, n);
        if (targetIdx >= 0 && targetIdx !== i && !seen.has(targetIdx)) {
          seen.add(targetIdx);
          out.push(canonicalIds[targetIdx]);
        }
      });
      return out;
    };
    const branchGroupRaw = item.branchGroup ?? item.parallelGroup;
    const branchLabelRaw = item.branchLabel ?? item.branchCondition ?? item.condition;
    return {
      ...item,
      event: item.event != null ? String(item.event) : String(item.title ?? item.label ?? item.text ?? ''),
      originalIndex: i,
      id: canonicalIds[i],
      branchGroup: typeof branchGroupRaw === 'string' ? branchGroupRaw.trim() : '',
      branchLabel: typeof branchLabelRaw === 'string' ? branchLabelRaw.trim() : '',
      nextStepIds: resolveList(Array.isArray(item.nextStepIds) ? item.nextStepIds : item.nextSteps),
      dependsOn: resolveList(Array.isArray(item.dependsOn) ? item.dependsOn : item.prevStepIds),
      parallelWith: resolveList(item.parallelWith),
      colorIdx: Math.floor(Math.random() * TIMELINE_PASTEL_COLORS.length),
    };
  });
  // Symmetrize parallelWith so declaring parallelWith on either peer links both.
  indexed.forEach((item) => {
    item.parallelWith.forEach((peerId) => {
      const peerIdx = canonicalIdToIdx.get(peerId);
      if (peerIdx != null && !indexed[peerIdx].parallelWith.includes(item.id)) {
        indexed[peerIdx].parallelWith.push(item.id);
      }
    });
  });
  return indexed;
};
const buildSequenceGraph = (indexedItems, structureType) => {
  const list = Array.isArray(indexedItems) ? indexedItems : [];
  const n = list.length;
  const mode = structureType === 'cycle' || structureType === 'branching' ? structureType : 'linear';
  const idToIdx = new Map();
  list.forEach((it, i) => idToIdx.set(it.id, i));
  const parallelPeers = Array.from({ length: n }, () => new Set());
  list.forEach((it, i) => {
    (Array.isArray(it.parallelWith) ? it.parallelWith : []).forEach((pid) => {
      const j = idToIdx.get(pid);
      if (j != null && j !== i) {
        parallelPeers[i].add(j);
        parallelPeers[j].add(i);
      }
    });
  });

  if (mode === 'linear' || n === 0) {
    return {
      structureType: 'linear',
      n,
      ancestors: Array.from({ length: n }, (_, i) => new Set(Array.from({ length: i }, (__, k) => k))),
      descendants: Array.from({ length: n }, (_, i) => new Set(Array.from({ length: Math.max(0, n - i - 1) }, (__, k) => i + 1 + k))),
      incomingCount: Array.from({ length: n }, (_, i) => (i > 0 ? 1 : 0)),
      outgoingIds: Array.from({ length: n }, (_, i) => (i < n - 1 ? [list[i + 1].id] : [])),
      parallelPeers,
      hasIncomparablePeer: Array.from({ length: n }, () => false),
      topoRank: Array.from({ length: n }, (_, i) => i),
      cycleStages: [],
    };
  }

  if (mode === 'cycle') {
    const cycleStages = [];
    const visited = new Set();
    for (let i = 0; i < n; i++) {
      if (visited.has(i)) continue;
      if (parallelPeers[i].size > 0) {
        const comp = new Set();
        const queue = [i];
        visited.add(i);
        while (queue.length) {
          const cur = queue.shift();
          comp.add(cur);
          parallelPeers[cur].forEach((nb) => {
            if (!visited.has(nb)) {
              visited.add(nb);
              queue.push(nb);
            }
          });
        }
        cycleStages.push(comp);
      } else if (list[i].branchGroup) {
        const grp = list[i].branchGroup;
        const comp = new Set([i]);
        visited.add(i);
        let j = i + 1;
        while (j < n && !visited.has(j) && list[j].branchGroup === grp && parallelPeers[j].size === 0) {
          comp.add(j);
          visited.add(j);
          j++;
        }
        cycleStages.push(comp);
      } else {
        visited.add(i);
        cycleStages.push(new Set([i]));
      }
    }
    const stageCount = cycleStages.length;
    const incomingCount = Array.from({ length: n }, () => 1);
    const outgoingIds = Array.from({ length: n }, () => []);
    const hasIncomparablePeer = Array.from({ length: n }, () => false);
    cycleStages.forEach((stage, sIdx) => {
      const prevStage = cycleStages[(sIdx - 1 + stageCount) % stageCount];
      const nextStage = cycleStages[(sIdx + 1) % stageCount];
      const nextIds = [...nextStage].map(idx => list[idx].id);
      stage.forEach((idx) => {
        incomingCount[idx] = prevStage.size;
        outgoingIds[idx] = nextIds;
        hasIncomparablePeer[idx] = stage.size > 1;
      });
    });
    return {
      structureType: 'cycle',
      n,
      ancestors: Array.from({ length: n }, () => new Set()),
      descendants: Array.from({ length: n }, () => new Set()),
      incomingCount,
      outgoingIds,
      parallelPeers,
      hasIncomparablePeer,
      topoRank: Array.from({ length: n }, (_, i) => i),
      cycleStages,
    };
  }

  // Branching / parallel DAG
  const outgoing = Array.from({ length: n }, () => new Set());
  const incoming = Array.from({ length: n }, () => new Set());
  const canReach = (start, target) => {
    if (start === target) return true;
    const seen = new Set([start]);
    const stack = [start];
    while (stack.length) {
      const cur = stack.pop();
      for (const nxt of outgoing[cur]) {
        if (nxt === target) return true;
        if (!seen.has(nxt)) {
          seen.add(nxt);
          stack.push(nxt);
        }
      }
    }
    return false;
  };
  const tryAddEdge = (u, v) => {
    if (u === v || u < 0 || v < 0 || u >= n || v >= n) return false;
    if (parallelPeers[u].has(v)) return false;
    if (outgoing[u].has(v)) return true;
    if (canReach(v, u)) return false; // Prevent cycles so board is always solvable
    outgoing[u].add(v);
    incoming[v].add(u);
    return true;
  };

  const explicitEdges = [];
  list.forEach((it, i) => {
    (Array.isArray(it.nextStepIds) ? it.nextStepIds : []).forEach((tid) => {
      const v = idToIdx.get(tid);
      if (v != null && v !== i && !parallelPeers[i].has(v)) explicitEdges.push([i, v]);
    });
    (Array.isArray(it.dependsOn) ? it.dependsOn : []).forEach((pid) => {
      const u = idToIdx.get(pid);
      if (u != null && u !== i && !parallelPeers[u].has(i)) explicitEdges.push([u, i]);
    });
  });

  if (explicitEdges.length > 0) {
    // Prefer forward edges first to preserve authored direction if an accidental cycle exists.
    explicitEdges.filter(([u, v]) => u < v).forEach(([u, v]) => tryAddEdge(u, v));
    explicitEdges.filter(([u, v]) => u > v).forEach(([u, v]) => tryAddEdge(u, v));
    // Anchor completely isolated nodes (e.g. partial nextStepIds where a trailing merge step omitted edges).
    const isolated = [];
    for (let i = 0; i < n; i++) {
      if (incoming[i].size === 0 && outgoing[i].size === 0) isolated.push(i);
    }
    isolated.forEach((x) => {
      for (let u = 0; u < x; u++) {
        if ((incoming[u].size > 0 || outgoing[u].size > 0) && outgoing[u].size === 0 && !parallelPeers[u].has(x)) {
          tryAddEdge(u, x);
        }
      }
      for (let v = x + 1; v < n; v++) {
        if ((incoming[v].size > 0 || outgoing[v].size > 0) && incoming[v].size === 0 && !parallelPeers[x].has(v)) {
          tryAddEdge(x, v);
        }
      }
    });
  } else {
    // Derive DAG regions from parallelWith and/or branchGroup metadata.
    const regions = [];
    const visited = new Set();
    for (let i = 0; i < n; i++) {
      if (visited.has(i)) continue;
      if (parallelPeers[i].size > 0) {
        const members = [];
        const queue = [i];
        visited.add(i);
        while (queue.length) {
          const cur = queue.shift();
          members.push(cur);
          parallelPeers[cur].forEach((nb) => {
            if (!visited.has(nb)) {
              visited.add(nb);
              queue.push(nb);
            }
          });
        }
        members.sort((a, b) => a - b);
        regions.push({ entries: members, exits: members });
      } else if (list[i].branchGroup) {
        const run = [];
        let j = i;
        while (j < n && !visited.has(j) && list[j].branchGroup && parallelPeers[j].size === 0) {
          run.push(j);
          visited.add(j);
          j++;
        }
        const byGroup = new Map();
        run.forEach((idx) => {
          const g = list[idx].branchGroup;
          if (!byGroup.has(g)) byGroup.set(g, []);
          byGroup.get(g).push(idx);
        });
        if (byGroup.size === 1) {
          // Single shared branchGroup in this region -> mutually interchangeable parallel peers.
          run.forEach((a) => run.forEach((b) => { if (a !== b) parallelPeers[a].add(b); }));
          regions.push({ entries: run, exits: run });
        } else {
          // Multiple named branch lanes -> ordered within each lane, parallel across lanes.
          const entries = [];
          const exits = [];
          byGroup.forEach((lane) => {
            entries.push(lane[0]);
            exits.push(lane[lane.length - 1]);
            for (let k = 0; k < lane.length - 1; k++) {
              tryAddEdge(lane[k], lane[k + 1]);
            }
          });
          regions.push({ entries, exits });
        }
      } else {
        visited.add(i);
        regions.push({ entries: [i], exits: [i] });
      }
    }
    for (let r = 0; r < regions.length - 1; r++) {
      regions[r].exits.forEach((u) => {
        regions[r + 1].entries.forEach((v) => {
          tryAddEdge(u, v);
        });
      });
    }
  }

  // Transitive closure (ancestors & descendants)
  const ancestors = Array.from({ length: n }, () => new Set());
  const descendants = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < n; i++) {
    const stack = [...outgoing[i]];
    while (stack.length) {
      const cur = stack.pop();
      if (!descendants[i].has(cur)) {
        descendants[i].add(cur);
        ancestors[cur].add(i);
        outgoing[cur].forEach((nxt) => stack.push(nxt));
      }
    }
  }
  const hasIncomparablePeer = Array.from({ length: n }, (_, i) => {
    for (let j = 0; j < n; j++) {
      if (j !== i && !ancestors[i].has(j) && !descendants[i].has(j)) return true;
    }
    return false;
  });
  // Deterministic Kahn topological rank (tie-broken by originalIndex)
  const inDeg = incoming.map(s => s.size);
  const avail = [];
  for (let i = 0; i < n; i++) if (inDeg[i] === 0) avail.push(i);
  const topoOrder = [];
  while (avail.length) {
    avail.sort((a, b) => a - b);
    const cur = avail.shift();
    topoOrder.push(cur);
    outgoing[cur].forEach((nxt) => {
      inDeg[nxt] -= 1;
      if (inDeg[nxt] === 0) avail.push(nxt);
    });
  }
  for (let i = 0; i < n; i++) if (!topoOrder.includes(i)) topoOrder.push(i);
  const topoRank = Array.from({ length: n }, () => 0);
  topoOrder.forEach((origIdx, r) => { topoRank[origIdx] = r; });

  return {
    structureType: 'branching',
    n,
    ancestors,
    descendants,
    incomingCount: incoming.map(s => s.size),
    outgoingIds: outgoing.map(s => [...s].sort((a, b) => a - b).map(idx => list[idx].id)),
    parallelPeers,
    hasIncomparablePeer,
    topoRank,
    cycleStages: [],
  };
};
const evaluateSequenceOrder = (currentItems, graph) => {
  const items = Array.isArray(currentItems) ? currentItems : [];
  const n = items.length;
  const mode = graph && graph.structureType ? graph.structureType : 'linear';
  if (n === 0) {
    return { isCorrect: false, correctCount: 0, stepCorrect: [], bestRotation: 0, expectedStageAtPos: [] };
  }
  if (mode === 'linear') {
    const stepCorrect = items.map((item, idx) => item.originalIndex === idx);
    const correctCount = stepCorrect.filter(Boolean).length;
    return { isCorrect: correctCount === n, correctCount, stepCorrect, bestRotation: 0, expectedStageAtPos: [] };
  }
  if (mode === 'cycle' && Array.isArray(graph.cycleStages) && graph.cycleStages.length > 0) {
    const stages = graph.cycleStages;
    const k = stages.length;
    let bestCount = -1;
    let bestRot = 0;
    let bestStepCorrect = items.map(() => false);
    let bestExpectedStages = [];
    for (let rot = 0; rot < k; rot++) {
      const expectedAtPos = [];
      for (let s = 0; s < k; s++) {
        const st = stages[(rot + s) % k];
        for (let c = 0; c < st.size; c++) expectedAtPos.push(st);
      }
      const matched = items.map((item, idx) => Boolean(expectedAtPos[idx] && expectedAtPos[idx].has(item.originalIndex)));
      const count = matched.filter(Boolean).length;
      if (count > bestCount) {
        bestCount = count;
        bestRot = rot;
        bestStepCorrect = matched;
        bestExpectedStages = expectedAtPos;
      }
    }
    return {
      isCorrect: bestCount === n,
      correctCount: bestCount,
      stepCorrect: bestStepCorrect,
      bestRotation: bestRot,
      expectedStageAtPos: bestExpectedStages,
    };
  }
  // Branching / parallel DAG: every ancestor must precede the step, every descendant must follow it.
  const posOf = new Map();
  items.forEach((item, idx) => posOf.set(item.originalIndex, idx));
  const stepCorrect = items.map((item, idx) => {
    const u = item.originalIndex;
    const anc = graph.ancestors && graph.ancestors[u];
    const desc = graph.descendants && graph.descendants[u];
    if (anc) {
      for (const a of anc) {
        const p = posOf.get(a);
        if (p != null && p >= idx) return false;
      }
    }
    if (desc) {
      for (const d of desc) {
        const p = posOf.get(d);
        if (p != null && p <= idx) return false;
      }
    }
    return true;
  });
  const correctCount = stepCorrect.filter(Boolean).length;
  return { isCorrect: correctCount === n, correctCount, stepCorrect, bestRotation: 0, expectedStageAtPos: [] };
};
const createSequenceDerangement = (arr, graph) => {
  const mode = graph && graph.structureType ? graph.structureType : 'linear';
  if (mode === 'linear') return createTimelineDerangement(arr);
  const n = arr.length;
  if (n <= 1) return arr;
  for (let attempt = 0; attempt < 100; attempt++) {
    const next = [...arr];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (next.every((item, idx) => item.originalIndex !== idx) && !evaluateSequenceOrder(next, graph).isCorrect) {
      return next;
    }
  }
  for (let attempt = 0; attempt < 100; attempt++) {
    const next = [...arr];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (!evaluateSequenceOrder(next, graph).isCorrect) return next;
  }
  const reversed = [...arr].reverse();
  if (!evaluateSequenceOrder(reversed, graph).isCorrect) return reversed;
  for (let i = 0; i < n - 1; i++) {
    const swapped = [...reversed];
    [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]];
    if (!evaluateSequenceOrder(swapped, graph).isCorrect) return swapped;
  }
  const rotated = [...arr];
  rotated.push(rotated.shift());
  return rotated;
};
const computeSequenceHintMove = (currentItems, graph, evalResult) => {
  const items = Array.isArray(currentItems) ? currentItems : [];
  const n = items.length;
  if (n <= 1) return null;
  const mode = graph && graph.structureType ? graph.structureType : 'linear';
  const ev = evalResult || evaluateSequenceOrder(items, graph);
  if (ev.isCorrect) return null;
  if (mode === 'linear') {
    const wrongIdx = items.findIndex((it, i) => it.originalIndex !== i);
    if (wrongIdx === -1) return null;
    return { fromIdx: wrongIdx, toIdx: items[wrongIdx].originalIndex };
  }
  if (mode === 'cycle' && Array.isArray(ev.expectedStageAtPos) && ev.expectedStageAtPos.length === n) {
    const wrongIdx = ev.stepCorrect.findIndex(ok => !ok);
    if (wrongIdx === -1) return null;
    const orig = items[wrongIdx].originalIndex;
    let targetIdx = ev.expectedStageAtPos.findIndex((st, slot) => st.has(orig) && !ev.stepCorrect[slot]);
    if (targetIdx === -1) targetIdx = ev.expectedStageAtPos.findIndex(st => st.has(orig));
    if (targetIdx === -1 || targetIdx === wrongIdx) return null;
    return { fromIdx: wrongIdx, toIdx: targetIdx };
  }
  // Branching DAG: pick misplaced step with lowest topological rank and place before its leftmost violated descendant (or after its rightmost violated ancestor).
  const posOf = new Map();
  items.forEach((it, idx) => posOf.set(it.originalIndex, idx));
  let pickIdx = -1;
  let bestRank = Infinity;
  items.forEach((it, idx) => {
    if (!ev.stepCorrect[idx]) {
      const r = Array.isArray(graph.topoRank) ? graph.topoRank[it.originalIndex] : it.originalIndex;
      if (r < bestRank) {
        bestRank = r;
        pickIdx = idx;
      }
    }
  });
  if (pickIdx === -1) return null;
  const u = items[pickIdx].originalIndex;
  let minViolatedDesc = Infinity;
  if (graph.descendants && graph.descendants[u]) {
    for (const d of graph.descendants[u]) {
      const p = posOf.get(d);
      if (p != null && p < pickIdx && p < minViolatedDesc) minViolatedDesc = p;
    }
  }
  if (minViolatedDesc < Infinity) return { fromIdx: pickIdx, toIdx: minViolatedDesc };
  let maxViolatedAnc = -1;
  if (graph.ancestors && graph.ancestors[u]) {
    for (const a of graph.ancestors[u]) {
      const p = posOf.get(a);
      if (p != null && p > pickIdx && p > maxViolatedAnc) maxViolatedAnc = p;
    }
  }
  if (maxViolatedAnc >= 0) return { fromIdx: pickIdx, toIdx: maxViolatedAnc };
  const fallbackTarget = Math.min(n - 1, Math.max(0, bestRank));
  return fallbackTarget !== pickIdx ? { fromIdx: pickIdx, toIdx: fallbackTarget } : null;
};
// AI-off sweep: "Explain why" needs usable text AI (host capability + student policy).
const gamesTextAiOff = () => {
  if (typeof window === 'undefined') return true;
  try {
    if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return true;
    const qr = window.__alloQrStudentMode;
    if (qr === true || (qr && typeof qr === 'object' && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === 'student-byok'))) return true;
    const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object') {
      if (mp.enabled === false || mp.disabled === true || mp.aiDisabled === true || mp.allowAi === false || mp.aiPolicy === 'off') return true;
      if (mp.version === 1 && (!Array.isArray(mp.connections) || mp.connections.length === 0)) return true;
    }
    const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
    if (sp && typeof sp.isAiDisabled === 'function' && sp.isAiDisabled()) return true;
    if (sp && typeof sp.isAiAllowed === 'function' && sp.isAiAllowed('text') === false) return true;
    if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('text')) return true;
    return false;
  } catch (_) { return true; }
};
const _gamesCheckCrisisText = (rawText) => {
  const s = String(rawText == null ? '' : rawText).normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '').trim();
  if (!s) return false;
  try {
    if (typeof window !== 'undefined') {
      const rehearse = (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function' && window.SelHub.safeRehearseCheck)
        || (typeof window.safeRehearseCheck === 'function' && window.safeRehearseCheck)
        || null;
      if (rehearse) {
        const rr = rehearse(s);
        if (rr && (rr.blocked || rr.crisis || rr.isCrisis || rr.safe === false)) return true;
      }
      if (window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
        const sr = window.SelHub.scanForCrisis(s);
        if (sr && (sr.flagged || sr.crisis || sr.isCrisis || sr.severity === 'critical')) return true;
      }
      const checker = (window.__alloShared && window.__alloShared.SafetyContentChecker)
        || window.SafetyContentChecker
        || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker))
        || null;
      if (checker && typeof checker.check === 'function') {
        const res = checker.check(s);
        if (Array.isArray(res)) {
          if (res.some(f => f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'))) return true;
        } else if (res && (res.blocked || res.crisis || res.isCrisis || res.safe === false || res.level === 'critical' || res.severity === 'critical')) {
          return true;
        }
      }
    }
  } catch (_) {}
  return /\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i.test(s)
    || /\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i.test(s)
    || /\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i.test(s);
};
const TimelineGame = React.memo(({ data, resourceInstanceId, onClose, playSound, onScoreUpdate, onGameComplete, onExplainIncorrect, initialImageSize, hideTranslations, stepReasons: initialStepReasons, onStepReasonsChange }) => {
  const { t } = useContext(LanguageContext);
  const tr = (key, fallback) => gameMessage(t, key, fallback);
  const reducedMotion = useReducedMotion();
  const [items, setSequenceItems] = useState([]);
  const [structureType, setStructureType] = useState('linear');
  const [sequenceGraph, setSequenceGraph] = useState(() => buildSequenceGraph([], 'linear'));
  const [isWon, setIsWon] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [draggingIdx, setDraggingIdx] = useState(null);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [keyboardLiftedIdx, setKeyboardLiftedIdx] = useState(null);
  const [progressionLabel, setProgressionLabel] = useState('');
  // In-game image size slider — initial value comes from teacher's preview size
  // (passed via initialImageSize prop). Student can adjust live for accessibility.
  const [imageSize, setImageSize] = useState(() => {
    const n = parseInt(initialImageSize, 10);
    return Number.isFinite(n) && n >= 64 && n <= 300 ? n : 96;
  });
  const [progressionLabelEn, setProgressionLabelEn] = useState('');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [lastCorrectCount, setLastCorrectCount] = useState(null); // null until first check
  const [explanations, setExplanations] = useState({}); // originalIndex -> text | 'loading'
  const [hintHidden, setHintHidden] = useState(false);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [confirmReveal, setConfirmReveal] = useState(false);
  // Optional per-step justification ("Why does this step come here?").
  // Persisted via stepReasons/onStepReasonsChange and never blocks sequencing or score.
  const [stepReasons, setStepReasons] = useState(() => normalizeSequenceStepReasons(initialStepReasons));
  const [openReasonStepId, setOpenReasonStepId] = useState(null);
  const [reasonCrisisMsg, setReasonCrisisMsg] = useState('');
  const stepReasonsRef = useRef(stepReasons);
  stepReasonsRef.current = stepReasons;
  const initialStepReasonsRef = useRef(initialStepReasons);
  initialStepReasonsRef.current = initialStepReasons;
  const onStepReasonsChangeRef = useRef(onStepReasonsChange);
  onStepReasonsChangeRef.current = onStepReasonsChange;
  const reasonPanelRef = useRef(null);
  const pendingTimelineFocusRef = useRef(null);
  // Sticky for this data: a later scored round still reports the earlier reveal.
  const revealedThisSessionRef = useRef(false);
  // Keep the first actual check across retries of this resource. The checked
  // order itself stays local, and is invalidated by every kind of move.
  const firstCheckRef = useRef(null);
  const missedStepRef = useRef(null);
  const [recall, setRecall] = useState(null);
  const sessionHintsRef = useRef(0);
  const checkedOrderRef = useRef(null);
  const setItems = useCallback((next) => {
      checkedOrderRef.current = null;
      setLastCorrectCount(null);
      setExplanations({});
      setConfirmReveal(false);
      setSequenceItems(next);
  }, []);
  const earned = isWon && !answerRevealed;
  const itemRefs = useRef([]);
  const itemButtonRefs = useRef([]);
  const normalizedItemsRef = useRef([]);
  const timelineDialogRef = useRef(null);
  const timelineCloseRef = useRef(null);
  useGameDialogFocus(timelineDialogRef, timelineCloseRef, recall ? () => setRecall(null) : onClose);
  useEffect(() => {
    const pending = pendingTimelineFocusRef.current;
    if (!pending) return;
    pendingTimelineFocusRef.current = null;
    const dialog = timelineDialogRef.current;
    const findByAttr = (attr, val) =>
      Array.from(dialog?.querySelectorAll(`[${attr}]`) || []).find(el => el.getAttribute(attr) === String(val));
    const target = pending.revise
        ? dialog?.querySelector('[data-sequence-revise]')
        : pending.movedId != null
        ? findByAttr('data-sequence-step-id', pending.movedId)?.querySelector('[data-org-card-btn]')
        : pending.restart
        ? itemButtonRefs.current[0]
        : pending.reasonInputId != null
      ? findByAttr('data-sequence-reason-input', pending.reasonInputId)
      : pending.reasonToggleId != null
        ? findByAttr('data-sequence-reason-toggle', pending.reasonToggleId)
        : null;
    (target || timelineCloseRef.current || dialog)?.focus();
  }, [openReasonStepId, items, isWon, lastCorrectCount]);
  useEffect(() => {
    const panel = reasonPanelRef.current;
    if (!panel || openReasonStepId == null) return undefined;
    const onPanelKeyDown = (event) => {
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        const closingId = openReasonStepId;
        setOpenReasonStepId(null);
        pendingTimelineFocusRef.current = { reasonToggleId: closingId };
      }
    };
    panel.addEventListener('keydown', onPanelKeyDown);
    return () => panel.removeEventListener('keydown', onPanelKeyDown);
  }, [openReasonStepId]);
  useEffect(() => {
    if (!data) return;
    const fallback = t('timeline.progression_label_default') || 'Sequential Order';
    const { itemsArray, label, labelEn, structureType: nextStructure } = normalizeTimelineData(data, fallback);
    const indexed = indexTimelineItems(itemsArray);
    const graph = buildSequenceGraph(indexed, nextStructure);
    normalizedItemsRef.current = indexed;
    setStructureType(graph.structureType);
    setSequenceGraph(graph);
    setProgressionLabel(label);
    setProgressionLabelEn(labelEn);
    setItems(createSequenceDerangement(indexed, graph));
    setIsWon(false);
    setAttempts(0);
    setScore(0);
    setBestScore(0);
    setHintsUsed(0);
    setLastCorrectCount(null);
    setExplanations({});
    setHintHidden(false);
    setAnswerRevealed(false);
    setConfirmReveal(false);
    const seedReasons = normalizeSequenceStepReasons(initialStepReasonsRef.current);
    stepReasonsRef.current = seedReasons;
    setStepReasons(seedReasons);
    setOpenReasonStepId(null);
    setReasonCrisisMsg('');
    revealedThisSessionRef.current = false;
      firstCheckRef.current = null;
      missedStepRef.current = null;
      setRecall(null);
      sessionHintsRef.current = 0;
      touchDragIdx.current = null;
      setDraggingIdx(null);
    setAnnouncement(t('timeline.game.start_announcement'));
    setKeyboardLiftedIdx(null);
  }, [data]);
  const handleStepReasonChange = (stepId, rawValue) => {
    const key = String(stepId);
    const nextText = String(rawValue == null ? '' : rawValue).slice(0, 500);
    if (_gamesCheckCrisisText(nextText)) {
      const crisisMsg = tr('timeline.game.crisis_support', 'You matter, and help is available right now. Call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741, or call 911 in an emergency. Please reach out to a trusted adult.');
      setReasonCrisisMsg(crisisMsg);
      setAnnouncement(crisisMsg);
      try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Sequence Builder', contentSnippet: nextText.slice(0, 200) }); } catch (_) {}
    } else if (reasonCrisisMsg) {
      setReasonCrisisMsg('');
    }
    const next = { ...stepReasonsRef.current };
    if (nextText) next[key] = nextText;
    else delete next[key];
    stepReasonsRef.current = next;
    setStepReasons(next);
    if (typeof onStepReasonsChangeRef.current === 'function') {
      onStepReasonsChangeRef.current(normalizeSequenceStepReasons(next));
    }
  };
  const currentEvaluation = useMemo(() => evaluateSequenceOrder(items, sequenceGraph), [items, sequenceGraph]);
  const stepTitleById = useMemo(() => {
    const map = new Map();
    items.forEach((it) => map.set(it.id, it.event));
    return map;
  }, [items]);
  useEffect(() => {
    if (keyboardLiftedIdx === null) return;
    const el = itemButtonRefs.current[keyboardLiftedIdx];
    if (el && typeof el.focus === 'function') el.focus();
  }, [keyboardLiftedIdx, items]);
  useEffect(() => {
    if (draggingIdx === null) return;
    const blockScroll = (e) => { e.preventDefault(); };
    document.addEventListener('touchmove', blockScroll, { passive: false });
    return () => document.removeEventListener('touchmove', blockScroll);
  }, [draggingIdx]);
  const handleDragStart = (e, index) => {
    setDraggingIdx(index);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggingIdx === null || draggingIdx === index) return;
    const newItems = [...items];
    const draggedItem = newItems[draggingIdx];
    newItems.splice(draggingIdx, 1);
    newItems.splice(index, 0, draggedItem);
    setItems(newItems);
    setDraggingIdx(index);
  };
  const handleDragEnd = () => {
    if (draggingIdx !== null && playSound) playSound('click');
    setDraggingIdx(null);
  };
  // ── Touch support for mobile/tablet ──
  const touchDragIdx = useRef(null);
  const handleTouchStart = (e, index) => {
    if (isWon) return;
    if (openReasonStepId != null) return;
    touchDragIdx.current = index;
    setDraggingIdx(index);
  };
  const handleTouchMove = useCallback((e) => {
    if (touchDragIdx.current === null) return;
    e.preventDefault();
    const touch = e.touches[0];
    const currentIdx = touchDragIdx.current;
    const elements = itemRefs.current.filter(Boolean);
    for (let i = 0; i < elements.length; i++) {
      if (i === currentIdx) continue;
      const rect = elements[i].getBoundingClientRect();
      if (touch.clientY >= rect.top && touch.clientY <= rect.bottom) {
        setItems((prev) => {
          const next = [...prev];
          const dragged = next[currentIdx];
          next.splice(currentIdx, 1);
          next.splice(i, 0, dragged);
          return next;
        });
        touchDragIdx.current = i;
        setDraggingIdx(i);
        break;
      }
    }
  }, []);
  const handleTouchEnd = useCallback(() => {
    touchDragIdx.current = null;
    setDraggingIdx(null);
  }, []);
  const moveItem = (index, direction) => {
    const newItems = [...items];
    const itemToMove = newItems[index];
    if (direction === 'up' && index > 0) {
        [newItems[index], newItems[index - 1]] = [newItems[index - 1], newItems[index]];
        setItems(newItems);
        setAnnouncement(t('timeline.game.moved_up', { item: itemToMove.event, pos: index, total: items.length }));
        if (playSound) playSound('click');
    } else if (direction === 'down' && index < items.length - 1) {
        [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
        setItems(newItems);
        setAnnouncement(t('timeline.game.moved_down', { item: itemToMove.event, pos: index + 2, total: items.length }));
        if (playSound) playSound('click');
    }
  };
  const toggleKeyboardLift = (index) => {
      if (isWon) return;
      setOpenReasonStepId(null);
      if (keyboardLiftedIdx === index) {
          setKeyboardLiftedIdx(null);
          setAnnouncement(t('timeline.game.dropped', { item: items[index].event }));
      } else {
          setKeyboardLiftedIdx(index);
          setAnnouncement(t('timeline.game.lifted', { item: items[index].event }));
      }
      if (playSound) playSound('click');
  };
  const handleKeyDown = (e, index) => {
      if (isWon || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (keyboardLiftedIdx === index) {
          if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              setKeyboardLiftedIdx(null);
              setAnnouncement(t('timeline.game.dropped', { item: items[index].event }));
              return;
          }
          if (e.key === 'ArrowUp') {
              e.preventDefault();
              if (index > 0) {
                  moveItem(index, 'up');
                  setKeyboardLiftedIdx(index - 1);
              }
          } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              if (index < items.length - 1) {
                  moveItem(index, 'down');
                  setKeyboardLiftedIdx(index + 1);
              }
          }
      }
  };
  const checkOrder = () => {
    if (!items.length || isWon || checkedOrderRef.current === items) return;
    checkedOrderRef.current = items;
    setConfirmReveal(false);
    setKeyboardLiftedIdx(null);
    const evalResult = evaluateSequenceOrder(items, sequenceGraph);
    const correctCount = evalResult.correctCount;
    const isCorrect = evalResult.isCorrect;
    if (!isCorrect && missedStepRef.current == null) {
        missedStepRef.current = items.find((_, i) => !evalResult.stepCorrect[i])?.originalIndex;
    }
    if (!firstCheckRef.current) {
        firstCheckRef.current = {
            correct: correctCount, total: items.length,
            hintsUsed: sessionHintsRef.current, answerRevealed: revealedThisSessionRef.current,
        };
    }
    setAttempts(attempts + 1);
    const hintPenalty = hintsUsed * 15;
    // Tuned bonus: linear decay 100 → 10 across attempts, no long plateau.
    const attemptBonus = Math.max(10, 100 - (attempts * 12));
    let currentScore = Math.max(0, (correctCount * 20) - hintPenalty);
    setLastCorrectCount(correctCount);
    const cleanedStepReasons = {};
    items.forEach((it) => {
      const note = String(stepReasonsRef.current[String(it.id)] || '').trim();
      if (note) cleanedStepReasons[String(it.id)] = note;
    });
    const hasStepReasons = Object.keys(cleanedStepReasons).length > 0;
    if (isCorrect) {
        setOpenReasonStepId(null);
        setIsWon(true);
        const totalPoints = Math.max(0, currentScore + attemptBonus);
        setScore(totalPoints);
        setBestScore(prev => Math.max(prev, totalPoints));
        setAnnouncement(t('timeline.game.win_announcement', { score: totalPoints }) || `Sequence complete! ${totalPoints} points.`);
        if (onScoreUpdate) onScoreUpdate(totalPoints, "Sequence Builder");
        if (onGameComplete) {
          onGameComplete('timeline', {
            score: totalPoints,
            eventsOrdered: items.length,
            totalEvents: items.length,
            attempts: attempts + 1,
            firstCheck: { ...firstCheckRef.current },
            ...(resourceInstanceId ? { resourceInstanceId } : {}),
            hintsUsed,
            sessionHintsUsed: sessionHintsRef.current,
            answerRevealed: revealedThisSessionRef.current,
            bestScore: Math.max(bestScore, totalPoints),
            ...(structureType !== 'linear' ? { structureType } : {}),
            ...(hasStepReasons ? { stepReasons: cleanedStepReasons } : {}),
          });
        }
        if (playSound) playSound('correct');
    } else {
        pendingTimelineFocusRef.current = { revise: true };
        setScore(currentScore);
        setAnnouncement(
            t('timeline.game.partial_correct', { correct: correctCount, total: items.length }) ||
            `${correctCount} of ${items.length} in the correct position — keep trying!`
        );
        if (playSound) playSound('incorrect');
    }
  };
  // The host sets this while student AI is off (project setting or a QR link without AI).
  const studentAiOff = gamesTextAiOff();
  const handleExplainClick = async (item) => {
      if (!onExplainIncorrect || studentAiOff) return;
      if (checkedOrderRef.current !== items) return;
      const key = item.originalIndex;
      if (explanations[key] && explanations[key] !== 'loading') {
          setExplanations(prev => { const next = { ...prev }; delete next[key]; return next; });
          return;
      }
      setExplanations(prev => ({ ...prev, [key]: 'loading' }));
      try {
          const currentPosition = items.findIndex(i => i.originalIndex === item.originalIndex);
          const correctPosition = item.originalIndex;
          const sortedByCorrect = [...normalizedItemsRef.current];
          const text = await Promise.resolve(onExplainIncorrect(item, correctPosition, currentPosition, progressionLabel, sortedByCorrect));
          if (checkedOrderRef.current !== items) return;
          setExplanations(prev => ({ ...prev, [key]: text || t('timeline.game.why_none') || 'No explanation available.' }));
      } catch (e) {
          if (checkedOrderRef.current !== items) return;
          setExplanations(prev => ({ ...prev, [key]: t('timeline.game.why_failed') || "Couldn't generate an explanation right now." }));
      }
  };
  const useHint = () => {
      if (isWon) return;
      const move = computeSequenceHintMove(items, sequenceGraph, currentEvaluation);
      if (!move) return;
      const next = [...items];
      const [moved] = next.splice(move.fromIdx, 1);
      next.splice(move.toIdx, 0, moved);
      setItems(next);
      sessionHintsRef.current += 1;
      setKeyboardLiftedIdx(null);
      setHintsUsed(prev => prev + 1);
      setAnnouncement(t('timeline.game.hint_used', { item: moved.event }) || `Hint: "${moved.event}" moved to its correct spot.`);
      if (playSound) playSound('click');
  };
  const revealAnswer = () => {
      if (isWon) return;
      // Sort items into a valid canonical order. Reveal = no points.
      const rankOf = (it) => (structureType === 'branching' && Array.isArray(sequenceGraph.topoRank)
        ? sequenceGraph.topoRank[it.originalIndex]
        : it.originalIndex);
      const sorted = [...items].sort((a, b) => rankOf(a) - rankOf(b));
      setItems(sorted);
      setOpenReasonStepId(null);
      setKeyboardLiftedIdx(null);
      setAnswerRevealed(true);
      revealedThisSessionRef.current = true;
      setIsWon(true);
      setScore(0);
      setAnnouncement(t('timeline.game.answer_revealed_announce') || 'Answer revealed. No points awarded.');
      if (playSound) playSound('reveal');
  };
  const hasPictures = items.some(item => item.image || item.imageUrl || item.visualUrl);
  const strategy = structureType === 'cycle'
    ? tr('games.progress.cycle_clue', 'Trace the cycle in the same direction. The last stage leads back to the first.')
    : structureType === 'branching'
    ? tr('games.progress.branch_clue', 'Does one step depend on the other, or can the two paths run separately?')
    : tr('games.progress.order_clue', 'Picture what needs to be ready before each step. Try again.');
  const challenge = useMemo(() => isWon ? sequenceRecall(t, items, sequenceGraph, missedStepRef.current) : null, [isWon, t, items, sequenceGraph]);
  const reset = () => {
    setRecall(null);
     const itemsArray = normalizedItemsRef.current || [];
     setItems(createSequenceDerangement(itemsArray, sequenceGraph));
     setIsWon(false);
     // A new round can score again, as the reveal banner promises; the reveal
     // itself is still reported with the completion (revealedThisSessionRef).
     setAnswerRevealed(false);
     setConfirmReveal(false);
     pendingTimelineFocusRef.current = { restart: true };
    touchDragIdx.current = null;
    setDraggingIdx(null);
     setScore(0);
     setHintsUsed(0);
     setLastCorrectCount(null);
     setExplanations({});
     stepReasonsRef.current = {};
     setStepReasons({});
     setOpenReasonStepId(null);
     setReasonCrisisMsg('');
     if (typeof onStepReasonsChangeRef.current === 'function') {
       onStepReasonsChangeRef.current({});
     }
     setAnnouncement(t('timeline.game.reset_announcement'));
     setKeyboardLiftedIdx(null);
     // bestScore intentionally preserved across resets within the same game session.
  };
  return (
    <div ref={timelineDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="timeline-game-title" data-organizer-game="timeline" className={`fixed inset-0 z-[260] bg-slate-50 flex flex-col${reducedMotion ? '' : ' animate-in motion-reduce:animate-none fade-in duration-300'}`}>
       <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
       <div data-game-header="true" className="p-4 bg-indigo-600 text-white flex flex-wrap justify-between items-center gap-3 shrink-0 shadow-md z-20">
           <div>
               <h3 id="timeline-game-title" className="font-bold text-lg flex items-center gap-2">
                   <ListOrdered size={20} className="text-yellow-300" aria-hidden="true"/> {t('timeline.game.header')}
               </h3>
               {!isWon && <p className="text-xs text-indigo-50">{tr('games.progress.order_intro', 'Use the arrows or drag a step to change its place.')}</p>}
           </div>
           <div className="flex flex-wrap items-center gap-3">
               <div hidden={!!recall || answerRevealed} style={recall || answerRevealed ? { display: 'none' } : undefined} data-org-score="true" className="bg-indigo-800/70 px-4 py-1.5 rounded-full border border-indigo-400 flex items-center gap-2">
                   <Trophy size={14} className="text-yellow-300" aria-hidden="true"/>
                   <span className="font-bold text-sm">{gamePointsLabel(t, score)}</span>
               </div>
               {hasPictures && !recall && <label data-org-score="true" className="min-h-11 flex items-center gap-1.5 text-xs text-indigo-50 bg-indigo-800/70 px-2.5 py-1.5 rounded-full border border-indigo-400 cursor-pointer" title={t('timeline.game.image_size_title') || 'Adjust card image size for accessibility'}>
                   <span className="font-bold uppercase tracking-wider text-xs">{t('timeline.game.image_size_label') || 'Image'}</span>
                   <input
                       type="range" min={64} max={300} step={16}
                       value={imageSize}
                       onChange={(e) => setImageSize(parseInt(e.target.value, 10) || 96)}
                       className="w-20 accent-yellow-400"
                       aria-label={t('timeline.game.image_size_label') || 'Image size'}
                       aria-valuetext={`${imageSize}px`}
                   />
                   <span className="font-bold w-7 text-end tabular-nums">{imageSize}</span>
               </label>}
               <GameThemeToggle />
               <span data-game-help-slot="" className="empty:hidden" />
               <button ref={timelineCloseRef} type="button" onClick={onClose} className="min-w-11 min-h-11 inline-flex items-center justify-center hover:bg-indigo-500 rounded-full transition-colors focus:ring-2 focus:ring-white" aria-label={t('timeline.game.close_aria')}><X size={24} aria-hidden="true"/></button>
           </div>
       </div>
       <div data-org-canvas="true" className="flex-grow overflow-y-auto p-6 bg-slate-100 relative custom-scrollbar">
           {recall && <OrganizerRecall t={t} challenge={recall} onBack={() => setRecall(null)} />}
           {isWon && !recall && !answerRevealed && !reducedMotion && <ConfettiExplosion />}
           {answerRevealed && !recall && (
               <div data-org-banner="true" className="max-w-3xl mx-auto mb-4 px-4 py-3 bg-slate-100 border border-slate-400 rounded-lg text-slate-800 text-sm font-medium text-center">
                   👁 {t('timeline.game.answer_revealed_banner') || 'Answer revealed — no points this round. Play again to try for a score.'}
               </div>
           )}
           <div hidden={!!recall} className={`max-w-3xl mx-auto relative ${isWon ? '' : 'min-h-full pb-20'}`}>
               {!isWon && (
                   <div data-sequence-guide className="relative z-30 flex flex-col items-center gap-2 mb-8">
                       <div data-org-pill="true" className={`bg-white/95 backdrop-blur-sm px-6 py-2 rounded-full border border-indigo-200 shadow-sm text-indigo-700 text-xs font-bold uppercase tracking-wider flex items-center gap-2${reducedMotion ? '' : ' animate-in motion-reduce:animate-none slide-in-from-top-2'}`}>
                           <ArrowDown size={14} aria-hidden="true" /> {structureType === 'cycle' ? tr('games.progress.cycle_arrange', 'Connect the stages in a loop') : t('timeline.game.arrange_instruction')} <ArrowDown size={14} aria-hidden="true" />
                       </div>
                       {progressionLabel && (
                           <div data-org-accent-pill="true" className={`bg-indigo-700 text-white px-4 py-1.5 rounded-full text-xs font-bold flex flex-col items-center gap-0.5 shadow-md${reducedMotion ? '' : ' animate-in motion-reduce:animate-none slide-in-from-top-3'}`}>
                               <div className="flex items-center gap-2">
                                   <span className="text-indigo-100">{t('timeline.order_by')}</span> {progressionLabel}
                               </div>
                               {!hideTranslations && progressionLabelEn && progressionLabelEn !== progressionLabel && (
                                   <div className="text-xs font-normal italic text-indigo-100">{progressionLabelEn}</div>
                               )}
                           </div>
                       )}
                       <div className="flex flex-wrap gap-2 justify-center">
                           {structureType !== 'linear' && (
                               <div data-sequence-structure={structureType} data-org-status-pill="true" className="bg-indigo-50 text-indigo-800 border border-indigo-300 px-3 py-1 rounded-full text-xs font-bold shadow-sm inline-flex items-center gap-1.5">
                                   <span aria-hidden="true">{structureType === 'cycle' ? '↻' : '⑂'}</span>
                                   <span>
                                       {structureType === 'cycle'
                                           ? tr('timeline.game.structure_cycle_badge', 'Cycle — any valid starting stage works in order')
                                           : tr('timeline.game.structure_branching_badge', 'Branching — parallel steps can be ordered either way')}
                                   </span>
                               </div>
                           )}
                           {lastCorrectCount !== null && !isWon && (
                               <div tabIndex={-1} data-sequence-revise data-org-status-pill="true" className="bg-amber-50 text-amber-900 border border-amber-300 px-3 py-2 rounded-xl text-sm font-bold shadow-sm focus:ring-2 focus:ring-indigo-600">
                                   <bdi dir="ltr">{lastCorrectCount} / {items.length}</bdi> <bdi>{t('timeline.game.in_correct_position') || 'in correct position'}</bdi>
                                   <div className="flex items-center gap-2 font-normal">
                                       <span>{strategy}</span><SpeakButton text={strategy} />
                                   </div>
                               </div>
                           )}
                           {bestScore > 0 && (
                               <div data-org-status-pill="true" className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                                   {t('timeline.game.best') || 'Best'}: {gamePointsLabel(t, bestScore)}
                               </div>
                           )}
                           {hintsUsed > 0 && (
                               <div data-org-status-pill="true" className="bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                                   {t('timeline.game.hints_used', { n: hintsUsed }) || `${hintsUsed} hint${hintsUsed === 1 ? '' : 's'} used`}
                               </div>
                           )}
                       </div>
                       {!hintHidden && attempts === 0 && keyboardLiftedIdx === null && items.length > 0 && (
                           <div className="text-xs text-slate-700 italic flex items-center gap-2">
                               <span>{t('timeline.game.keyboard_hint') || 'Keyboard: Enter to lift, ↑/↓ to move, Enter to drop.'}</span>
                               <button type="button" data-org-inline-btn="true" onClick={() => setHintHidden(true)} className="min-w-11 min-h-11 rounded underline hover:text-slate-900 focus:ring-2 focus:ring-indigo-500" aria-label={t('common.dismiss') || 'Dismiss'}>×</button>
                           </div>
                       )}
                   </div>
               )}
               <div className="relative ps-8 sm:ps-0">
                   <div data-org-track="true" className="absolute left-3 sm:left-1/2 top-0 bottom-0 w-1.5 bg-indigo-100 rounded-full -translate-x-1/2 z-0"></div>
                   <div className="space-y-6 sm:space-y-0" role="list">
                       {items.map((item, idx) => {
                           const colorClass = TIMELINE_PASTEL_COLORS[item.colorIdx % TIMELINE_PASTEL_COLORS.length];
                           const isLeft = idx % 2 === 0;
                           const isDragging = draggingIdx === idx;
                           const isLifted = keyboardLiftedIdx === idx;
                           const isStepCorrect = currentEvaluation.stepCorrect[idx] === true;
                           const outgoingIds = Array.isArray(sequenceGraph.outgoingIds?.[item.originalIndex]) ? sequenceGraph.outgoingIds[item.originalIndex] : [];
                           const incomingCount = Number(sequenceGraph.incomingCount?.[item.originalIndex] || 0);
                           const isParallelStep = structureType === 'branching' && ((Array.isArray(item.parallelWith) && item.parallelWith.length > 0) || Boolean(sequenceGraph.hasIncomparablePeer?.[item.originalIndex]));
                           const showBranchMeta = structureType !== 'linear' && Boolean(item.branchGroup || item.branchLabel || isParallelStep || (structureType === 'branching' && (outgoingIds.length > 1 || incomingCount > 1)));
                           const stepReasonRaw = typeof stepReasons[String(item.id)] === 'string' ? stepReasons[String(item.id)] : '';
                           const stepReasonTrimmed = stepReasonRaw.trim();
                           const isReasonOpen = !isWon && openReasonStepId === item.id;
                           const safeStepDomId = String(item.id).replace(/[^a-zA-Z0-9_-]/g, '_');
                           const reasonPanelId = `sequence-reason-panel-${safeStepDomId}`;
                           const reasonInputId = `sequence-reason-input-${safeStepDomId}`;
                           const nextTargetTitles = structureType === 'branching'
                               ? outgoingIds.map(tid => stepTitleById.get(tid)).filter(Boolean)
                               : [];
                           return (
                           <div
                               key={item.id}
                               ref={el => itemRefs.current[idx] = el}
                               role="listitem"
                               aria-roledescription={_alloW2DT("games.ui.draggable_timeline_item", "draggable timeline item")}
                               draggable={!isWon && !isReasonOpen}
                               onDragStart={(e) => handleDragStart(e, idx)}
                               onDragOver={(e) => handleDragOver(e, idx)}
                               onDragEnd={handleDragEnd}
                               onTouchMove={handleTouchMove}
                               onTouchEnd={handleTouchEnd}
                               onTouchCancel={handleTouchEnd}
                               className={`relative z-10 sm:flex sm:items-center sm:justify-between group rounded-2xl ${reducedMotion ? '' : 'transition-all duration-300'} ${isDragging ? `opacity-20 ${reducedMotion ? '' : 'scale-95'}` : 'opacity-100'} ${isLifted ? `z-50 ring-4 ring-yellow-400 ring-offset-4 shadow-2xl ${reducedMotion ? '' : 'scale-105'}` : ''}`}
                               data-help-key="timeline_draggable_item"
                               data-sequence-step-id={item.id}
                               data-sequence-branch-group={item.branchGroup || undefined}
                           >
                               <div className={`hidden sm:block sm:w-1/2 ${!isLeft ? 'order-1' : 'order-2'}`}></div>
                               <div data-org-dot={earned && isStepCorrect ? 'won' : 'idle'} style={isWon && !reducedMotion ? { transitionDelay: `${Math.min(idx * 60, 600)}ms` } : undefined} className={`absolute left-3 sm:left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full border-4 border-white shadow-sm z-20 ${reducedMotion ? '' : 'transition-all duration-300'} ${earned && isStepCorrect ? `bg-green-500 ${reducedMotion ? '' : 'scale-110'}` : 'bg-indigo-300 group-hover:bg-indigo-500'}`}>
                                   {earned && isStepCorrect && (
                                       <div className={`absolute -right-1 -top-1 text-green-700 opacity-75${reducedMotion ? '' : ' animate-ping motion-reduce:animate-none'}`}><CheckCircle2 size={24} aria-hidden="true"/></div>
                                   )}
                               </div>
                               <div className={`sm:w-1/2 ps-10 sm:ps-0 ${isLeft ? 'sm:pe-12 sm:text-end order-1' : 'sm:ps-12 sm:text-start order-2'} ${reducedMotion ? '' : 'transition-all duration-300'}`}>
                                   <div data-org-card="true" data-org-state={answerRevealed ? 'example' : earned ? 'won' : isLifted ? 'selected' : 'idle'} style={isWon && !reducedMotion ? { transitionDelay: `${Math.min(idx * 60, 600)}ms` } : undefined} className={`
                                       relative p-5 rounded-2xl border-2 shadow-sm
                                       ${answerRevealed ? 'bg-white border-indigo-200 text-slate-800' : earned
                                           ? 'bg-green-50 border-green-200 opacity-95'
                                           : `${colorClass} hover:shadow-md cursor-grab active:cursor-grabbing ${reducedMotion ? '' : 'transition-all transform duration-200 hover:-translate-y-1'}`
                                       }
                                   `}>
                                       <div data-sequence-tools className="flex items-center gap-2 mb-1">
                                         <span data-org-badge="true" className={`min-w-6 h-6 px-1 rounded-full flex items-center justify-center text-xs font-black ${earned ? 'bg-green-200 text-green-900' : 'bg-black/10 text-slate-800'}`}>{idx + 1}</span>
                                         {!isWon && <>
                                           <span data-sequence-handle aria-hidden="true" style={{ touchAction: "none" }} onTouchStart={(e) => handleTouchStart(e, idx)}
                                             className="flex-1 min-w-0 min-h-11 inline-flex items-center gap-1 cursor-grab select-none text-xs font-bold text-slate-700">
                                             <GripVertical size={20} aria-hidden="true" /> <span className="break-words">{tr('games.progress.drag', 'Drag')}</span>
                                           </span>
                                           <div data-org-move-pill="true" role="group" aria-label={item.event} className="flex gap-1 bg-white/95 rounded-xl shadow-sm border border-slate-300">
                                             <button type="button" onClick={(e) => { e.stopPropagation(); pendingTimelineFocusRef.current = { movedId: item.id }; moveItem(idx, 'up'); }} disabled={idx === 0} className="min-w-11 min-h-11 inline-flex items-center justify-center text-slate-700 hover:text-indigo-700 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 rounded" aria-label={t('move_up')} data-help-key="timeline_move_up"><ArrowUp size={18} aria-hidden="true"/></button>
                                             <button type="button" onClick={(e) => { e.stopPropagation(); pendingTimelineFocusRef.current = { movedId: item.id }; moveItem(idx, 'down'); }} disabled={idx === items.length - 1} className="min-w-11 min-h-11 inline-flex items-center justify-center text-slate-700 hover:text-indigo-700 disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 rounded" aria-label={t('move_down')} data-help-key="timeline_move_down"><ArrowDown size={18} aria-hidden="true"/></button>
                                           </div>
                                         </>}
                                       </div>
                                       <div className="min-w-0 break-words">
                                           {isWon && (item.date || item.date_en) && (
                                               <div data-org-date={earned ? 'true' : 'example'} className={`inline-block px-2 py-0.5 rounded-md text-xs font-black uppercase tracking-wider mb-2 ${earned ? 'bg-green-100 text-green-800' : 'bg-indigo-50 text-indigo-800'} ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in'}`}>
                                                   {item.date}
                                               </div>
                                           )}
                                           {showBranchMeta && (
                                               <div className={`flex flex-wrap gap-1.5 mb-2 ${isLeft ? 'sm:justify-end' : 'justify-start'}`}>
                                                   {(item.branchGroup || item.branchLabel) && (
                                                       <span
                                                           data-seq-branch-badge={item.branchGroup || item.branchLabel}
                                                           className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-900 border border-indigo-300"
                                                       >
                                                           <span aria-hidden="true">⑂</span>
                                                           <span>
                                                               {item.branchGroup
                                                                   ? `${tr('timeline.game.branch_label', 'Branch')}: ${item.branchGroup}${item.branchLabel && item.branchLabel !== item.branchGroup ? ` — ${item.branchLabel}` : ''}`
                                                                   : item.branchLabel}
                                                           </span>
                                                       </span>
                                                   )}
                                                   {isParallelStep && (
                                                       <span
                                                           data-seq-parallel-badge="true"
                                                           className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-white/90 text-indigo-900 border border-indigo-300"
                                                       >
                                                           {tr('timeline.game.parallel_step_badge', 'Parallel (either order)')}
                                                       </span>
                                                   )}
                                                   {structureType === 'branching' && outgoingIds.length > 1 && (
                                                       <span
                                                           data-seq-fork-badge="true"
                                                           className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-300"
                                                       >
                                                           <span aria-hidden="true">⑂</span>
                                                           <span>{tr('timeline.game.fork_step_badge', 'Splits into {n} paths').replace('{n}', String(outgoingIds.length))}</span>
                                                       </span>
                                                   )}
                                                   {structureType === 'branching' && incomingCount > 1 && (
                                                       <span
                                                           data-seq-merge-badge="true"
                                                           className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-300"
                                                       >
                                                           <span aria-hidden="true">⇥</span>
                                                           <span>{tr('timeline.game.merge_step_badge', 'Joins {n} paths').replace('{n}', String(incomingCount))}</span>
                                                       </span>
                                                   )}
                                               </div>
                                           )}
                                           {item.image && (
                                               <img
                                                   loading="lazy"
                                                   src={item.image}
                                                   alt={item.decorative ? '' : (isWon && item.date ? `${item.date}: ${item.alt || item.event || ''}` : (item.alt || item.event || ''))}
                                                   className={`mx-auto mb-2 object-contain rounded-lg bg-white border ${earned ? 'border-green-200' : 'border-slate-200'}`}
                                                   style={{ width: imageSize, height: imageSize }}
                                               />
                                           )}
                                           <div className={`text-sm font-bold leading-snug flex items-center gap-1 ${earned ? 'text-green-900' : ''}`}>
                                               {isWon ? (
                                                   <span>{item.event}</span>
                                               ) : (
                                                   <>
                                                       <button
                                                           ref={el => itemButtonRefs.current[idx] = el}
                                                           type="button"
                                                           data-org-card-btn="true"
                                                           aria-pressed={isLifted}
                                                           aria-label={`${item.event}. ${t('timeline.game.position_aria', {pos: idx + 1, total: items.length})}. ${isLifted ? t('timeline.game.lifted_aria') : t('timeline.game.lift_aria')}`}
                                                           onKeyDownCapture={(event) => { if (event.key === 'Escape') handleKeyDown(event, idx); }}
                                                       onKeyDown={(event) => handleKeyDown(event, idx)}
                                                           onClick={() => toggleKeyboardLift(idx)}
                                                           className="min-h-11 min-w-0 break-words flex-1 rounded-lg px-2 py-2 text-start focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                       >
                                                           {item.event}
                                                       </button>
                                                       <SpeakButton text={item.event} size={11} />
                                                   </>
                                               )}
                                           </div>
                                           {!hideTranslations && item.event_en && (
                                               <div className={`text-xs italic mt-1 ${earned ? 'text-green-800' : 'text-slate-700'}`}>
                                                   {item.event_en}
                                               </div>
                                           )}
                                           {isWon && structureType === 'branching' && nextTargetTitles.length > 0 && (
                                               <div
                                                   data-seq-next-connector="true"
                                                   className="mt-2 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-900 text-start"
                                               >
                                                   <span aria-hidden="true">→ </span>
                                                   {tr('timeline.game.leads_to_label', 'Leads to')}: {nextTargetTitles.join(' / ')}
                                               </div>
                                           )}
                                           {isWon && structureType === 'cycle' && idx === items.length - 1 && items.length >= 2 && (
                                               <div
                                                   data-seq-cycle-connector="true"
                                                   className="mt-2 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-900 text-start"
                                               >
                                                   <span aria-hidden="true">↻ </span>
                                                   {tr('timeline.game.cycles_back_to', 'Cycles back to')}: {items[0].event}
                                               </div>
                                           )}
                                           {onExplainIncorrect && !studentAiOff && !isWon && lastCorrectCount !== null && !isStepCorrect && (
                                               <>
                                                   <button
                                                       type="button"
                                                       data-org-why-btn="true"
                                                       onClick={(e) => { e.stopPropagation(); handleExplainClick(item); }}
                                                       className="min-h-11 mt-2 text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-white/90 border border-indigo-300 hover:border-indigo-500 rounded px-3 py-2 transition-colors inline-flex items-center gap-1 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                       aria-label={t('timeline.game.why_aria') || 'Explain why this is out of place'}
                                                       aria-busy={explanations[item.originalIndex] === 'loading'}
                                                   >
                                                       {explanations[item.originalIndex] === 'loading'
                                                           ? (t('timeline.game.why_loading') || '…')
                                                           : (explanations[item.originalIndex]
                                                               ? (t('timeline.game.why_hide') || 'Hide why')
                                                               : (t('timeline.game.why_label') || 'Why?'))}
                                                   </button>
                                                   {explanations[item.originalIndex] && explanations[item.originalIndex] !== 'loading' && (
                                                       <div data-org-explain="true" className="mt-1 p-2 bg-indigo-50 border border-indigo-200 rounded text-xs text-indigo-900 leading-snug text-start">
                                                           {explanations[item.originalIndex]}
                                                       </div>
                                                   )}
                                               </>
                                           )}
                                           {!isWon && (
                                               <div
                                                   className="mt-2 w-full min-w-0 text-start"
                                                   onDragStart={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                                   onTouchStart={(e) => e.stopPropagation()}
                                                   onMouseDown={(e) => e.stopPropagation()}
                                               >
                                                   <button
                                                       type="button"
                                                       data-sequence-reason-toggle={item.id}
                                                       aria-expanded={isReasonOpen}
                                                       aria-controls={reasonPanelId}
                                                       aria-label={`${stepReasonTrimmed ? tr('timeline.game.edit_step_reason', 'Edit why this step comes here') : tr('timeline.game.step_reason_prompt', 'Why does this step come here?')} — ${item.event}`}
                                                       onClick={(e) => {
                                                           e.stopPropagation();
                                                           if (isReasonOpen) {
                                                               setOpenReasonStepId(null);
                                                           } else {
                                                               setKeyboardLiftedIdx(null);
                                                               setOpenReasonStepId(item.id);
                                                               pendingTimelineFocusRef.current = { reasonInputId: item.id };
                                                           }
                                                       }}
                                                       className="w-full min-h-11 px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white/90 hover:bg-indigo-50 text-xs font-semibold text-indigo-800 text-start flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                                   >
                                                       <span className="min-w-0 break-words">
                                                           <span aria-hidden="true">{stepReasonTrimmed ? '✓ ' : '✎ '}</span>
                                                           {stepReasonTrimmed
                                                               ? tr('timeline.game.step_reason_saved_toggle', 'Why does this step come here? (Note added)')
                                                               : tr('timeline.game.step_reason_prompt', 'Why does this step come here?')}
                                                       </span>
                                                       {!stepReasonTrimmed && (
                                                           <span className="text-xs font-normal text-slate-600 shrink-0">
                                                               {tr('common.optional', 'Optional')}
                                                           </span>
                                                       )}
                                                   </button>
                                                   {!isReasonOpen && stepReasonTrimmed && (
                                                       <p
                                                           data-sequence-reason-summary={item.id}
                                                           className="mt-1 px-2.5 py-1.5 rounded-lg bg-white/90 border border-indigo-100 text-xs text-slate-800 text-start leading-snug break-words"
                                                       >
                                                           <span className="font-bold text-indigo-900">{tr('timeline.game.your_reason_label', 'Your note')}: </span>
                                                           {stepReasonTrimmed}
                                                       </p>
                                                   )}
                                                   {isReasonOpen && (
                                                       <div
                                                           ref={reasonPanelRef}
                                                           id={reasonPanelId}
                                                           data-sequence-reason-panel={item.id}
                                                           className="mt-1.5 p-2.5 rounded-lg border border-indigo-300 bg-white text-start space-y-2"
                                                       >
                                                           <label
                                                               htmlFor={reasonInputId}
                                                               className="block text-xs font-bold text-indigo-900"
                                                           >
                                                               {tr('timeline.game.step_reason_prompt', 'Why does this step come here?')} ({tr('timeline.game.step_position_short', 'Step')} {idx + 1})
                                                           </label>
                                                           <textarea
                                                               id={reasonInputId}
                                                               data-sequence-reason-input={item.id}
                                                               rows={2}
                                                               maxLength={500}
                                                               value={stepReasonRaw}
                                                               onChange={(e) => handleStepReasonChange(item.id, e.target.value)}
                                                               placeholder={tr('timeline.game.step_reason_placeholder', 'Optional: explain what causes this step or why it belongs here...')}
                                                               className="w-full text-xs border border-slate-300 rounded-md p-2 text-slate-800 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                                           />
                                                           {reasonCrisisMsg && (
                                                               <div role="alert" data-seq-reason-crisis="true" className="rounded border border-rose-300 bg-rose-50 p-2 text-xs font-semibold text-rose-900">
                                                                   {reasonCrisisMsg}
                                                               </div>
                                                           )}
                                                           <div className="flex flex-wrap items-center justify-between gap-2">
                                                               <span className="text-xs text-slate-600">
                                                                   {tr('timeline.game.step_reason_optional_hint', 'Optional note — never required to check order')}
                                                               </span>
                                                               <div className="flex items-center gap-1.5">
                                                                   {stepReasonTrimmed && (
                                                                       <button
                                                                           type="button"
                                                                           data-sequence-reason-clear={item.id}
                                                                           onClick={() => handleStepReasonChange(item.id, '')}
                                                                           aria-label={`${tr('common.clear', 'Clear')} — ${item.event}`}
                                                                           className="min-h-11 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                                                       >
                                                                           {tr('common.clear', 'Clear')}
                                                                       </button>
                                                                   )}
                                                                   <button
                                                                       type="button"
                                                                       data-sequence-reason-done={item.id}
                                                                       data-org-primary-btn="true"
                                                                       onClick={() => {
                                                                           setOpenReasonStepId(null);
                                                                           pendingTimelineFocusRef.current = { reasonToggleId: item.id };
                                                                       }}
                                                                       aria-label={`${tr('common.done', 'Done')} — ${item.event}`}
                                                                       className="min-h-11 px-3 py-1 rounded bg-indigo-700 hover:bg-indigo-800 text-xs font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                                                   >
                                                                       {tr('common.done', 'Done')}
                                                                   </button>
                                                               </div>
                                                           </div>
                                                       </div>
                                                   )}
                                               </div>
                                           )}
                                           {isWon && stepReasonTrimmed && (
                                               <div
                                                   data-sequence-reason-summary={item.id}
                                                   className="mt-2 w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-white/90 border border-indigo-200 text-xs text-slate-800 text-start leading-snug break-words"
                                               >
                                                   <span className="font-bold text-indigo-900">{tr('timeline.game.your_reason_label', 'Your note')}: </span>
                                                   {stepReasonTrimmed}
                                               </div>
                                           )}
                                       </div>
                                   </div>
                               </div>
                           </div>
                       )})}
                   </div>
                   {structureType === 'cycle' && items.length >= 2 && (
                       <div className="mt-6 flex justify-center relative z-10">
                           <div
                               data-seq-cycle-loop="true"
                               data-org-pill="true"
                               className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-300 bg-white text-indigo-800 text-xs font-bold shadow-sm"
                           >
                               <span aria-hidden="true">↻</span>
                               <span>{tr('timeline.game.cycle_wraps_connector', 'Loops back to Step 1 (Cycle)')}</span>
                           </div>
                       </div>
                   )}
               </div>
           </div>
           {isWon && !recall && (
             <div className="max-w-3xl mx-auto px-4 pb-6">
               <GameReviewScreen
                 score={score}
                 title={answerRevealed ? tr('games.progress.worked_example', 'Worked example') : t('timeline.game.header')}
                            focusOnMount
                            progress={{ example: answerRevealed, firstCheck: firstCheckRef.current, attempts, hintsUsed: sessionHintsRef.current, answerRevealed: revealedThisSessionRef.current }}
                 items={items.map((item, idx) => {
                   const ok = currentEvaluation.stepCorrect[idx] === true;
                   const noteText = String(stepReasons[String(item.id)] || '').trim();
                   const detail = !ok
                     ? (t('timeline.game.correct_position', { pos: item.originalIndex + 1 }) || `Correct position: ${item.originalIndex + 1}`)
                     : item.branchGroup
                       ? `${tr('timeline.game.branch_label', 'Branch')}: ${item.branchGroup}${item.branchLabel && item.branchLabel !== item.branchGroup ? ` — ${item.branchLabel}` : ''}`
                       : (structureType === 'cycle' && idx === items.length - 1 && items.length >= 2)
                         ? `${tr('timeline.game.cycles_back_to', 'Cycles back to')}: ${items[0].event}`
                         : null;
                   return {
                     label: answerRevealed ? item.event : `${idx + 1}. ${item.event}`,
                     detail,
                     note: noteText ? `${tr('timeline.game.your_reason_label', 'Your note')}: ${noteText}` : undefined,
                     status: ok ? 'correct' : 'incorrect',
                   };
                 })}
                 onRecall={challenge ? () => setRecall(challenge) : undefined}
                 onPlayAgain={reset}
                 onClose={onClose}
                 t={t}
               />
             </div>
           )}
       </div>
       <div data-org-bank="true" hidden={!!recall} style={recall ? { display: 'none' } : undefined} className="p-4 bg-white border-t border-slate-200 flex flex-wrap justify-between items-center gap-3 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
           <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
               {answerRevealed ? tr('games.progress.worked_example', 'Worked example') : earned ? <span data-org-complete-status="true" className="text-green-700 flex items-center gap-1"><CheckCircle2 size={16} aria-hidden="true"/> {t('timeline.game.complete')}</span> : t('timeline.game.attempts', { attempts })}
           </div>
           <div className="flex flex-wrap gap-3">
               <button
                    type="button"
                    onClick={reset}
                    className="min-h-11 px-5 py-2.5 rounded-full text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-300 transition-colors flex items-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    aria-label={t('timeline.game.reset_aria')}
                    data-help-key="timeline_reset_btn"
               >
                   <RefreshCw size={14} aria-hidden="true"/> {t('timeline.game.reset')}
               </button>
               {!isWon && items.length > 0 && hintsUsed < Math.ceil(items.length / 3) && (
                   <button
                       type="button"
                       onClick={useHint}
                       data-org-hint-btn="true"
                       className="min-h-11 px-5 py-2.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 transition-colors flex items-center gap-2 focus:ring-2 focus:ring-amber-600 focus:ring-offset-2"
                       aria-label={t('timeline.game.hint_aria') || 'Use a hint'}
                       aria-describedby="sequence-move-cost"
                       title={t('timeline.game.hint_tooltip') || 'Move one item to its correct position (-15 pts)'}
                       data-help-key="timeline_hint_btn"
                   >
                       {t('timeline.game.hint') || 'Hint'} <bdi dir="ltr" id="sequence-move-cost" className="text-xs font-bold">{gamePointsLabel(t, -15)}</bdi> <span className="sr-only">({Math.ceil(items.length / 3) - hintsUsed} {t('common.left') || 'left'})</span>
                   </button>
               )}
               {!isWon && (
                   <button
                       type="button"
                       onClick={() => {
                           if (!confirmReveal) { setConfirmReveal(true); return; }
                           setConfirmReveal(false);
                           revealAnswer();
                       }}
                       onBlur={() => { if (confirmReveal) setConfirmReveal(false); }}
                       data-org-danger-btn={confirmReveal ? 'true' : undefined}
                       className={`min-h-11 px-5 py-2.5 rounded-full text-xs font-bold border transition-colors flex items-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${confirmReveal ? 'bg-amber-100 text-amber-900 border-amber-500 hover:bg-amber-200' : 'bg-slate-50 text-slate-700 border-slate-400 hover:bg-slate-100'}`}
                       aria-label={confirmReveal ? (t('timeline.game.confirm_reveal_aria') || 'Confirm showing the correct answer with no points') : (t('timeline.game.reveal_aria') || 'Show the correct answer (no points awarded)')}
                       title={t('timeline.game.reveal_tooltip') || 'Reveal the correct order — no points awarded'}
                       data-help-key="timeline_reveal_btn"
                   >
                       👁 {confirmReveal ? (t('timeline.game.confirm_reveal') || 'Confirm show answer') : (t('timeline.game.reveal') || 'Show answer')}
                   </button>
               )}
               {!isWon && (
                   <button
                       type="button"
                       aria-label={t('common.check_order')}
                        onClick={checkOrder}
                        disabled={items.length === 0 || lastCorrectCount !== null}
                        data-org-primary-btn="true"
                        className="min-h-11 px-6 py-2.5 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 hover:shadow-indigo-300 flex items-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed"
                        data-help-key="timeline_check_btn"
                   >
                       <CheckCircle2 size={16} /> {t('timeline.game.check_order')}
                   </button>
               )}
           </div>
       </div>
    </div>
  );
});
const ConceptSortGame = React.memo(({ data, resourceInstanceId, onClose, playSound, onGenerateItem, onScoreUpdate, onGameComplete, onExplainIncorrect, imageScale, onImageScaleChange, allowAddItems = true, placementReasons: initialPlacementReasons, onPlacementReasonsChange }) => {
  // Image scale: defaults to 2.0 if host doesn't pass one. Bounded 0.5–3.0 to
  // match the host's slider range. Used to scale card visuals during play.
  const _imgScale = (typeof imageScale === 'number' && imageScale >= 0.5 && imageScale <= 3.0) ? imageScale : 2.0;
  const _imgPx = Math.round(64 * _imgScale); // base 64px (w-16 h-16)
  const { t } = useContext(LanguageContext);
  const tr = (key, fallback) => gameMessage(t, key, fallback);
  // null is the unsorted tray. A real category may be named "deck".
  // Imported ids can be missing or collide after string conversion. One
  // control, note key and score entry must represent exactly one card.
  const playableIds = (cards, existing = []) => {
    const claimed = new Set(existing.map(it => String(it.id)));
    const reserved = new Set(cards.map(it => String(it.id)));
    return cards.map((card, index) => {
      const raw = card.id;
      const key = String(raw ?? '');
      const safe = (typeof raw === 'string' || Number.isFinite(raw)) && key.trim() &&
        !['__proto__', 'prototype', 'constructor'].includes(key) && !claimed.has(key);
      let id = raw;
      if (!safe) {
        let serial = index + existing.length;
        do { id = 'sort-card-' + serial++; } while (claimed.has(id) || reserved.has(id));
      }
      claimed.add(String(id));
      return { ...card, id };
    });
  };
  const normalizePlacementReasons = (raw) => {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((k) => {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      if (typeof raw[k] === 'string') {
        const clipped = raw[k].slice(0, 500);
        if (clipped.trim()) out[String(k)] = clipped;
      }
    });
    return out;
  };
  const [items, setItems] = useState([]);
  const [buckets, setBuckets] = useState([]);
  const [isChecked, setIsChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [draggedItem, setDraggedItem] = useState(null);
  const [newItemText, setNewItemText] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [keyboardSelectedItemId, setKeyboardSelectedItemId] = useState(null);
  const [hasUsedKeyboardCard, setHasUsedKeyboardCard] = useState(false);
  const [hintAutoHidden, setHintAutoHidden] = useState(false);
  // Cards confirmed correct on the last check. They stay where they are and
  // cannot be moved while the learner fixes the rest, so a retry never undoes
  // work that was already right.
  const [lockedIds, setLockedIds] = useState(() => new Set());
  const [explanations, setExplanations] = useState({}); // itemId -> text | 'loading'
  // Optional per-placed-card placement reasoning ("Why does this fit here?").
  // Persisted with placement state and never blocks drag/click sorting or score.
  const [placementReasons, setPlacementReasons] = useState(() => normalizePlacementReasons(initialPlacementReasons));
  const [openReasonItemId, setOpenReasonItemId] = useState(null);
  const [reasonCrisisMsg, setReasonCrisisMsg] = useState('');
  const placementReasonsRef = useRef(placementReasons);
  placementReasonsRef.current = placementReasons;
  const initialPlacementReasonsRef = useRef(initialPlacementReasons);
  initialPlacementReasonsRef.current = initialPlacementReasons;
  const onPlacementReasonsChangeRef = useRef(onPlacementReasonsChange);
  onPlacementReasonsChangeRef.current = onPlacementReasonsChange;
  const reasonPanelRef = useRef(null);
  const [imageFailCount, setImageFailCount] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  // Cards whose categoryId names no category are left out (they made every
  // check unwinnable); a board with no categories or no cards is not shown.
  const [orphanCount, setOrphanCount] = useState(0);
  const [unplayable, setUnplayable] = useState(false);
  // Shared anti-farming economics; kept across Reset like the other sort games.
  const scoreTrackerRef = useRef(null);
  // First-try record for this data: any check with a mistake makes the
  // eventual completion not perfect, and its misplacements are what we report.
  const sessionMissRef = useRef(false);
  const firstMissesRef = useRef(null);
  const firstCheckRef = useRef(null);
  const [recall, setRecall] = useState(null);
  // A pending generated card or explanation belongs only to this open board.
  const boardRevision = useRef(0);
  const checkedBoardRef = useRef(null);
  const invalidateBoard = () => {
      boardRevision.current += 1;
      setRecall(null);
      checkedBoardRef.current = null;
      setIsAdding(false);
      setDraggedItem(null);
      setKeyboardSelectedItemId(null);
  };
  const deckScrollRef = useRef(null);
  // Sibling flex rows give the board a real scroll boundary above the deck.
  // Native keyboard focus can now reveal a destination even after zooming.
  const [isDeckCollapsed, setIsDeckCollapsed] = useState(false);
  const [deckCanScrollRight, setDeckCanScrollRight] = useState(false);
  const [deckCanScrollLeft, setDeckCanScrollLeft] = useState(false);
  const menuRef = useRef(null);
  const conceptSortDialogRef = useRef(null);
  const conceptSortCloseRef = useRef(null);
  const pendingConceptFocusRef = useRef(null);
  useGameDialogFocus(conceptSortDialogRef, conceptSortCloseRef, recall ? () => setRecall(null) : onClose);
  React.useLayoutEffect(() => {
      const pending = pendingConceptFocusRef.current;
      if (!pending) return;
      pendingConceptFocusRef.current = null;
      const dialog = conceptSortDialogRef.current;
      const findByAttr = (attr, val) =>
          Array.from(dialog?.querySelectorAll(`[${attr}]`) || []).find(el => el.getAttribute(attr) === String(val));
      // Placement/retry controls unmount and Check becomes disabled. Restore
      // focus after that DOM update so the next key remains inside this game.
      const target = pending.itemId != null
          ? findByAttr('data-concept-sort-item-id', pending.itemId)
          : pending.reasonInputId != null
              ? findByAttr('data-concept-sort-reason-input', pending.reasonInputId)
              : pending.reasonToggleId != null
                  ? findByAttr('data-concept-sort-reason-toggle', pending.reasonToggleId)
                  : dialog?.querySelector(pending.selector);
      (target || conceptSortCloseRef.current || dialog)?.focus();
  }, [items, isChecked, keyboardSelectedItemId, openReasonItemId]);
  useEffect(() => {
      const panel = reasonPanelRef.current;
      if (!panel || openReasonItemId == null) return undefined;
      const onPanelKeyDown = (event) => {
          if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
          if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              const closingId = openReasonItemId;
              setOpenReasonItemId(null);
              pendingConceptFocusRef.current = { reasonToggleId: closingId };
          }
      };
      panel.addEventListener('keydown', onPanelKeyDown);
      return () => panel.removeEventListener('keydown', onPanelKeyDown);
  }, [openReasonItemId]);
  // Per-card “Ask why” remains optional. An explicit practice-copy
  // requirement checks for a response only, never its content or quality.
  const requireReasons = data?.requireReasons === true;
  const reasonNeeded = tr('resource_nav.adjust.need_reason', 'Give a reason for each placement before checking. Reasons do not change your score.');
  const missingReasons = requireReasons ? items.filter(i => i.currentContainer !== null &&
    !String(placementReasons[String(i.id)] || i.placementReason || '').trim()) : [];
  const isWon = isChecked && items.length > 0 && items.every(i => i.currentContainer === i.categoryId);
  const pastelColors = [
    'bg-blue-50 border-blue-200 hover:border-blue-300',
    'bg-green-50 border-green-200 hover:border-green-300',
    'bg-yellow-50 border-yellow-200 hover:border-yellow-300',
    'bg-purple-50 border-purple-200 hover:border-purple-300',
    'bg-pink-50 border-pink-200 hover:border-pink-300',
    'bg-orange-50 border-orange-200 hover:border-orange-300',
    'bg-teal-50 border-teal-200 hover:border-teal-300',
    'bg-rose-50 border-rose-200 hover:border-rose-300'
  ];
  const bucketColorMap = {
      blue: { bg: 'bg-blue-100', text: 'text-blue-900', border: 'border-blue-200' },
      green: { bg: 'bg-green-100', text: 'text-green-900', border: 'border-green-200' },
      red: { bg: 'bg-red-100', text: 'text-red-900', border: 'border-red-200' },
      yellow: { bg: 'bg-yellow-100', text: 'text-yellow-900', border: 'border-yellow-200' },
      purple: { bg: 'bg-purple-100', text: 'text-purple-900', border: 'border-purple-200' },
      pink: { bg: 'bg-pink-100', text: 'text-pink-900', border: 'border-pink-200' },
      indigo: { bg: 'bg-indigo-100', text: 'text-indigo-900', border: 'border-indigo-200' },
      teal: { bg: 'bg-teal-100', text: 'text-teal-900', border: 'border-teal-200' },
      orange: { bg: 'bg-orange-100', text: 'text-orange-900', border: 'border-orange-200' },
      gray: { bg: 'bg-slate-100', text: 'text-slate-900', border: 'border-slate-200' },
      slate: { bg: 'bg-slate-100', text: 'text-slate-900', border: 'border-slate-200' },
      default: { bg: 'bg-slate-100', text: 'text-slate-900', border: 'border-slate-200' }
  };
  useEffect(() => {
    if (!data) return;
    const seenCats = new Set();
    const cats = (Array.isArray(data.categories) ? data.categories : []).filter(c => c && c.id != null && c.id !== '' && !seenCats.has(String(c.id)) && seenCats.add(String(c.id)));
    const idByKey = new Map(cats.map(c => [String(c.id), c.id]));
    const allItems = (Array.isArray(data.items) ? data.items : []).filter(Boolean);
    const rawItems = allItems.filter(it => idByKey.has(String(it.categoryId))).map(it => ({
    ...it, ...(data.hidePictures === true ? { image: null } : {}), categoryId: idByKey.get(String(it.categoryId))
  }));
    setBuckets(cats);
    setOrphanCount(allItems.length - rawItems.length);
    setUnplayable(cats.length === 0 || rawItems.length === 0);
    scoreTrackerRef.current = makeSortScoreTracker();
    sessionMissRef.current = false;
    firstMissesRef.current = null;
    firstCheckRef.current = null;
    invalidateBoard();
    setNewItemText('');
    setAnnouncement('');
    setIsDeckCollapsed(false);
    const seedReasons = normalizePlacementReasons(initialPlacementReasonsRef.current);
    const initItems = playableIds(rawItems).map(item => ({
        ...item,
        currentContainer: null,
        placementReason: seedReasons[String(item.id)] || '',
        colorIdx: Math.floor(Math.random() * pastelColors.length)
    }));
    for (let i = initItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [initItems[i], initItems[j]] = [initItems[j], initItems[i]];
    }
    // Detect partial image coverage: if SOME items have images but not all, the rest failed.
    const withImg = rawItems.filter(it => it.image).length;
    const failed = (withImg > 0 && withImg < rawItems.length) ? (rawItems.length - withImg) : 0;
    setImageFailCount(failed);
    setItems(initItems);
    setIsChecked(false);
    setLockedIds(new Set());
    setScore(0);
    setBestScore(0);
    setAttempts(0);
    setExplanations({});
    setPlacementReasons(seedReasons);
    setOpenReasonItemId(null);
    setReasonCrisisMsg('');
    setKeyboardSelectedItemId(null);
    setHasUsedKeyboardCard(false);
  }, [data]);
  const handlePlacementReasonChange = (itemId, rawValue) => {
    const key = String(itemId);
    const nextText = String(rawValue == null ? '' : rawValue).slice(0, 500);
    if (_gamesCheckCrisisText(nextText)) {
      const crisisMsg = tr('concept_sort.crisis_support', 'You matter, and help is available right now. Call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741, or call 911 in an emergency. Please reach out to a trusted adult.');
      setReasonCrisisMsg(crisisMsg);
      setAnnouncement(crisisMsg);
      try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Concept Sort', contentSnippet: nextText.slice(0, 200) }); } catch (_) {}
    } else if (reasonCrisisMsg) {
      setReasonCrisisMsg('');
    }
    setItems(prev => prev.map(it => (String(it.id) === key ? { ...it, placementReason: nextText } : it)));
    const next = { ...placementReasonsRef.current };
    if (nextText) next[key] = nextText;
    else delete next[key];
    placementReasonsRef.current = next;
    setPlacementReasons(next);
    if (typeof onPlacementReasonsChangeRef.current === 'function') {
      onPlacementReasonsChangeRef.current(normalizePlacementReasons(next));
    }
  };
  const handleDragStart = (e, item) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const handleDrop = (e, targetContainerId) => {
    e.preventDefault();
    if (isChecked || !draggedItem || lockedIds.has(draggedItem.id)) return;
    if (targetContainerId === null && openReasonItemId === draggedItem.id) setOpenReasonItemId(null);
    setItems(prev => prev.map(item =>
      item.id === draggedItem.id ? { ...item, currentContainer: targetContainerId } : item
    ));
    const bucketLabel = targetContainerId === null
      ? (t('concept_sort.unsorted_aria') || 'unsorted deck')
      : ((buckets.find(b => b.id === targetContainerId) || {}).label || targetContainerId);
    setAnnouncement(`${draggedItem.content}: ${t('concept_sort.announce.moved_to') || 'moved to'} ${bucketLabel}`);
    setDraggedItem(null);
    if(playSound) playSound('click');
  };
  const handleCardKeyDown = (e, item) => {
      if (isChecked || lockedIds.has(item.id) || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (keyboardSelectedItemId === item.id) {
              setKeyboardSelectedItemId(null);
          } else {
              setKeyboardSelectedItemId(item.id);
              setHasUsedKeyboardCard(true);
              if (playSound) playSound('click');
          }
      }
  };
  const handleKeyboardMove = (targetContainerId) => {
      if (keyboardSelectedItemId == null || isChecked || lockedIds.has(keyboardSelectedItemId)) return;
      const movedItem = items.find(it => it.id === keyboardSelectedItemId);
      if (targetContainerId === null && openReasonItemId === keyboardSelectedItemId) setOpenReasonItemId(null);
      pendingConceptFocusRef.current = { itemId: keyboardSelectedItemId };
      setItems(prev => prev.map(item =>
        item.id === keyboardSelectedItemId ? { ...item, currentContainer: targetContainerId } : item
      ));
      const bucketLabel = targetContainerId === null
        ? (t('concept_sort.unsorted_aria') || 'unsorted deck')
        : ((buckets.find(b => b.id === targetContainerId) || {}).label || targetContainerId);
      if (movedItem) {
        setAnnouncement(`${movedItem.content}: ${t('concept_sort.announce.moved_to') || 'moved to'} ${bucketLabel}`);
      }
      setKeyboardSelectedItemId(null);
      if (playSound) playSound('click');
  };
  useEffect(() => {
      if (keyboardSelectedItemId != null && menuRef.current) {
          const firstButton = menuRef.current.querySelector('button[data-move-here]');
          if (firstButton) firstButton.focus();
      }
  }, [keyboardSelectedItemId]);
  const handleAddItem = async () => {
      if (!allowAddItems || !newItemText.trim() || isAdding || isChecked) return;
      if (_gamesCheckCrisisText(newItemText)) {
          const crisisMsg = 'You matter, and help is available right now. Call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741, or call 911 in an emergency. Please reach out to a trusted adult.';
          setAnnouncement(crisisMsg);
          if (typeof window !== 'undefined' && window.AlloFlowUX && typeof window.AlloFlowUX.toast === 'function') window.AlloFlowUX.toast(crisisMsg, 'warning');
          try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Concept Sort', contentSnippet: String(newItemText || '').slice(0, 200) }); } catch (_) {}
          return;
      }
      if (!onGenerateItem || gamesTextAiOff()) {
          const message = t('common.coming_soon') || 'This feature is coming soon.';
          setAnnouncement(message);
          if (typeof window !== 'undefined' && window.AlloFlowUX && typeof window.AlloFlowUX.toast === 'function') window.AlloFlowUX.toast(message, 'info');
          return;
      }
      const revision = boardRevision.current;
      setIsAdding(true);
      try {
          const newItem = await Promise.resolve(onGenerateItem(newItemText, buckets));
          if (boardRevision.current !== revision || gamesTextAiOff()) return;
          const home = newItem ? buckets.find(b => String(b.id) === String(newItem.categoryId)) : null;
          if (newItem && !home) {
              const message = t('concept_sort.add_item_no_category') || 'That card could not be matched to one of these categories. Try different words.';
              setAnnouncement(message);
              if (window.AlloFlowUX && typeof window.AlloFlowUX.toast === 'function') window.AlloFlowUX.toast(message, 'warning');
          } else if (newItem) {
              setIsChecked(false);
              setItems(prev => [...prev, {
                  ...playableIds([newItem], prev)[0],
                  categoryId: home.id,
                  currentContainer: null,
                  colorIdx: prev.length + Math.floor(Math.random() * 10)
              }]);
              setNewItemText('');
              if (playSound) playSound('click');
          }
      } catch (e) {
          warnLog("Add item failed", e);
      } finally {
          if (boardRevision.current === revision) setIsAdding(false);
      }
  };
  const checkAnswers = () => {
    if (unplayable || isChecked || !items.length || checkedBoardRef.current === items || items.some(i => i.currentContainer === null)) return;
    if (missingReasons.length) {
        const id = missingReasons[0].id;
        setAnnouncement(reasonNeeded);
        if (openReasonItemId === id) reasonPanelRef.current?.querySelector('textarea')?.focus();
        else {
            pendingConceptFocusRef.current = { reasonInputId: id };
            setOpenReasonItemId(id);
        }
        return;
    }
    invalidateBoard();
    checkedBoardRef.current = items;
    setAttempts(attempts + 1);
    let correctCount = 0;
    let incorrectCount = 0;
    let delta = 0;
    if (!scoreTrackerRef.current) scoreTrackerRef.current = makeSortScoreTracker();
    const tracker = scoreTrackerRef.current;
    items.forEach(item => {
      if (item.currentContainer !== null) {
          if (item.currentContainer === item.categoryId) {
            correctCount++;
            delta += tracker.correct(item.id);
          } else {
            incorrectCount++;
            delta += tracker.incorrect(item.id);
          }
      }
    });
    // Locked cards were already awarded, so a retry earns only the fixes.
    const earnedPoints = Math.max(0, score + delta);
    const total = items.length;
    if (!firstCheckRef.current) firstCheckRef.current = { correct: correctCount, total };
    pendingConceptFocusRef.current = { selector: correctCount === total ? '[role="region"] h3' : '[data-help-key="concept_sort_retry_incorrect"]' };
    setScore(earnedPoints);
    setBestScore(prev => Math.max(prev, earnedPoints));
    setOpenReasonItemId(null);
    setIsChecked(true);
    const cleanedPlacementReasons = {};
    items.forEach(it => {
      if (it.currentContainer !== null) {
        const note = String(placementReasons[String(it.id)] || it.placementReason || '').trim();
        if (note) cleanedPlacementReasons[String(it.id)] = note;
      }
    });
    const hasPlacementReasons = Object.keys(cleanedPlacementReasons).length > 0;
    if (correctCount === total) {
      setAnnouncement(t('concept_sort.announce.checked_perfect') || `All ${total} sorted correctly. Activity complete.`);
    } else {
      const tmpl = t('concept_sort.announce.checked');
      setAnnouncement(
        tmpl
          ? tmpl.replace('{correct}', String(correctCount)).replace('{total}', String(total)).replace('{incorrect}', String(incorrectCount))
          : `Sorted ${correctCount} of ${total} correctly. ${incorrectCount} need to move.`
      );
    }
    if (onScoreUpdate && correctCount === total) onScoreUpdate(earnedPoints, "Concept Sort Complete");
    // Capture per-item misplacement details so the teacher dashboard can
    // aggregate misconceptions across the class ("item X was placed in
    // category B by N students when it belongs in A"). Always fire — even
    // on incorrect-but-not-yet-perfect runs — so partial-attempt data
    // reaches the teacher dashboard, not just perfect-completion runs.
    const incorrectPlacements = items
      .filter(it => it.currentContainer !== null && it.currentContainer !== it.categoryId)
      .map(it => {
          const placedCat = (data.categories || []).find(c => c.id === it.currentContainer);
          const correctCat = (data.categories || []).find(c => c.id === it.categoryId);
          return {
              itemId: it.id,
              itemText: it.content || it.text || it.label || '',
              placedCategoryId: it.currentContainer,
              placedCategoryLabel: (placedCat && placedCat.label) || it.currentContainer,
              correctCategoryId: it.categoryId,
              correctCategoryLabel: (correctCat && correctCat.label) || it.categoryId,
          };
      });
    if (incorrectCount > 0 && !sessionMissRef.current) {
        sessionMissRef.current = true;
        firstMissesRef.current = incorrectPlacements;
    }
    if (correctCount === total) {
        if(playSound) playSound('correct');
        if (onGameComplete) {
          onGameComplete('conceptSort', {
            score: earnedPoints,
            correctPlacements: correctCount,
            totalItems: total,
            // Perfect means right on the first check; a board finished after
            // "Fix the N incorrect" or a Reset reports its first misplacements.
            isPerfect: !sessionMissRef.current,
            attempts: attempts + 1,
            firstCheck: { ...firstCheckRef.current },
            ...(resourceInstanceId ? { resourceInstanceId } : {}),
            bestScore: Math.max(bestScore, earnedPoints),
            incorrectPlacements: firstMissesRef.current || [],
            ...(hasPlacementReasons ? { placementReasons: cleanedPlacementReasons } : {}),
          });
        }
    } else {
        if(playSound) playSound('reveal');
        // Partial-attempt result: fire onGameComplete with attempt data so the
        // teacher dashboard can detect class-wide misconceptions even when no
        // single student has reached perfection yet.
        if (onGameComplete) {
          onGameComplete('conceptSortAttempt', {
            score: earnedPoints,
            correctPlacements: correctCount,
            totalItems: total,
            isPerfect: false,
            attempts: attempts + 1,
            firstCheck: { ...firstCheckRef.current },
            ...(resourceInstanceId ? { resourceInstanceId } : {}),
            bestScore: Math.max(bestScore, earnedPoints),
            incorrectPlacements,
            ...(hasPlacementReasons ? { placementReasons: cleanedPlacementReasons } : {}),
          });
        }
    }
  };
  const studentAiOff = gamesTextAiOff();
  const handleExplainClick = async (item) => {
      if (!onExplainIncorrect || studentAiOff) return;
      if (explanations[item.id] && explanations[item.id] !== 'loading') {
          setExplanations(prev => { const next = { ...prev }; delete next[item.id]; return next; });
          return;
      }
      setExplanations(prev => ({ ...prev, [item.id]: 'loading' }));
      try {
          const correct = buckets.find(b => b.id === item.categoryId);
          const chosen = buckets.find(b => b.id === item.currentContainer);
          const text = await Promise.resolve(onExplainIncorrect(item, correct, chosen));
          if (checkedBoardRef.current !== items) return;
          setExplanations(prev => ({ ...prev, [item.id]: text || t('concept_sort.why_none') || "No explanation available." }));
      } catch (e) {
          if (checkedBoardRef.current !== items) return;
          setExplanations(prev => ({ ...prev, [item.id]: t('concept_sort.why_failed') || "Couldn't generate an explanation right now." }));
      }
  };
  const challenge = useMemo(() => isWon ? sortRecall(t, items, buckets, firstMissesRef.current) : null, [isWon, t, items, buckets]);
  const reset = () => {
    const resetItems = items.map(i => ({ ...i, currentContainer: null, placementReason: '' }));
    for (let i = resetItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [resetItems[i], resetItems[j]] = [resetItems[j], resetItems[i]];
    }
    pendingConceptFocusRef.current = { itemId: resetItems[0]?.id };
    setIsDeckCollapsed(false);
    setItems(resetItems);
    setIsChecked(false);
    invalidateBoard();
    // A reset mid-sort does not erase an earlier mistake or pay for a card twice.
    // Play Again after a completed round starts a new points total.
    if (isWon) {
        setScore(0);
        scoreTrackerRef.current = makeSortScoreTracker();
    }
    setExplanations({});
    placementReasonsRef.current = {};
    setPlacementReasons({});
    setOpenReasonItemId(null);
    setReasonCrisisMsg('');
    if (typeof onPlacementReasonsChangeRef.current === 'function') {
      onPlacementReasonsChangeRef.current({});
    }
    setLockedIds(new Set());
    setAnnouncement(t('concept_sort.announce.reset') || 'Board reset. All items returned to deck.');
  };
  // After a check with mistakes: keep every correct card locked in its bucket
  // and return only the incorrect ones to the deck. Before this the only way
  // forward was Reset, which sent all cards back, correct ones included.
  const retryIncorrect = () => {
    if (!isChecked) return;
    const correctIds = new Set(items.filter(i => i.currentContainer !== null && i.currentContainer === i.categoryId).map(i => i.id));
    const returned = items.filter(i => i.currentContainer !== null && i.currentContainer !== i.categoryId);
    if (!returned.length) return;
    pendingConceptFocusRef.current = { itemId: returned[0].id };
    setIsDeckCollapsed(false);
    const nextItems = items.map(i => (correctIds.has(i.id) ? i : { ...i, currentContainer: null }));
    setItems(nextItems);
    setLockedIds(correctIds);
    setIsChecked(false);
    setOpenReasonItemId(null);
    invalidateBoard();
    setExplanations(prev => { const next = { ...prev }; returned.forEach(i => { delete next[i.id]; }); return next; });
    setKeyboardSelectedItemId(null);
    const tmpl = t('concept_sort.announce.retry_incorrect');
    setAnnouncement(tmpl
      ? tmpl.replace('{kept}', String(correctIds.size)).replace('{returned}', String(returned.length))
      : `${correctIds.size} correct card${correctIds.size === 1 ? '' : 's'} kept in place. ${returned.length} returned to the deck to sort again.`);
    if (playSound) playSound('click');
  };
  const incorrectPlacedCount = isChecked ? items.filter(i => i.currentContainer !== null && i.currentContainer !== i.categoryId).length : 0;
  const renderCard = (item) => {
    const isLongTextCard = String(item.content || '').length > 80;
    // Reviewed author feedback is plain text and becomes available only after
    // a placement is checked. Do not mount answer text in the unsorted deck.
    const authoredExplanation = typeof item.explanation === 'string' && item.explanation.length <= 1500
      ? item.explanation.trim() : '';
    const canReview = isChecked && item.currentContainer !== null;
    const imageDescription = item.image ? matchingImageDescription(item) : '';
    const cardDescription = imageDescription && imageDescription !== item.content
      ? `${item.content}. ${imageDescription}` : item.content;
    let statusClass = `${pastelColors[item.colorIdx % pastelColors.length]} border-2`;
    if (isChecked && item.currentContainer !== null) {
        if (item.currentContainer === item.categoryId) {
            statusClass = "border-green-500 bg-green-50 ring-2 ring-green-200";
        } else {
            statusClass = 'border-red-400 bg-red-50 border-dashed';
        }
    }
    if (keyboardSelectedItemId === item.id) {
        statusClass = "border-yellow-400 bg-yellow-50 ring-4 ring-yellow-200 z-30 scale-105";
    }
    const locked = lockedIds.has(item.id);
    if (locked && !isChecked) statusClass = "border-green-500 bg-green-50 ring-2 ring-green-200 cursor-default";
    const cardAriaLabel = locked
      ? `${cardDescription}. ${gameMessage(t, 'concept_sort.locked_aria', 'Correct and locked in place.')}`
      : canReview
        ? `${cardDescription}. ${item.currentContainer === item.categoryId ? gameMessage(t, 'common.correct', 'Correct') : gameMessage(t, 'common.incorrect', 'Incorrect')}. ${gameMessage(t, 'concept_sort.sorted_aria', 'Sorted')}: ${buckets.find(b => b.id === item.currentContainer)?.label || item.currentContainer}.`
        : `${cardDescription}. ${item.currentContainer === null ? t('concept_sort.unsorted_aria') : t('concept_sort.sorted_aria')}. ${t('concept_sort.move_aria')}`;
    const isInteractiveCard = !isChecked && !locked;
    const isPlaced = item.currentContainer !== null;
    const cardReasonRaw = typeof placementReasons[String(item.id)] === 'string'
      ? placementReasons[String(item.id)]
      : (typeof item.placementReason === 'string' ? item.placementReason : '');
    const cardReasonTrimmed = cardReasonRaw.trim();
    // A request on one card by itself is always optional.
    const reasonRequested = requireReasons || item.askReason === true;
    const isReasonOpen = isPlaced && isInteractiveCard && openReasonItemId === item.id;
    const placedBucketLabel = isPlaced
      ? (buckets.find(b => b.id === item.currentContainer)?.label || item.currentContainer)
      : '';
    const safeItemDomId = String(item.id).replace(/[^a-zA-Z0-9_-]/g, '_');
    const reasonPanelId = `concept-sort-reason-panel-${safeItemDomId}`;
    const reasonInputId = `concept-sort-reason-input-${safeItemDomId}`;
    const toggleCardPick = () => {
      if (keyboardSelectedItemId === item.id) { setKeyboardSelectedItemId(null); }
      else { setKeyboardSelectedItemId(item.id); if (playSound) playSound('click'); }
    };
    return (
      <div
        key={item.id}
        data-cs-card-state={isChecked && item.currentContainer !== null ? (item.currentContainer === item.categoryId ? 'correct' : 'wrong') : keyboardSelectedItemId === item.id ? 'selected' : locked ? 'locked' : 'idle'}
        data-concept-sort-item-id={isInteractiveCard ? undefined : item.id}
        data-help-key={isInteractiveCard ? undefined : 'concept_sort_card_item'}
        data-locked={locked ? 'true' : undefined}
        draggable={isInteractiveCard ? undefined : false}
        tabIndex={isInteractiveCard ? undefined : -1}
        role={isInteractiveCard ? undefined : 'group'}
        aria-label={isInteractiveCard ? undefined : cardAriaLabel}
        className={`
            relative p-3 rounded-lg shadow-sm transition-all transform mb-2 animate-in motion-reduce:animate-none zoom-in duration-200
            ${statusClass} ${isInteractiveCard ? 'cursor-grab active:cursor-grabbing hover:scale-105' : 'cursor-default'} ${draggedItem && draggedItem.id === item.id ? 'opacity-30 scale-95' : ''}
        `}
      >
        {isInteractiveCard ? (
          <div className="flex items-center gap-1.5" style={isLongTextCard ? { flexDirection: 'column', width: '100%' } : undefined}>
            <div
              data-concept-sort-item-id={item.id}
              data-help-key="concept_sort_card_item"
              draggable={true}
              onDragStart={(e) => handleDragStart(e, item)}
              onDragEnd={() => setDraggedItem(null)}
              role="button"
              tabIndex={0}
              aria-pressed={keyboardSelectedItemId === item.id}
              aria-label={cardAriaLabel}
              onKeyDown={(e) => handleCardKeyDown(e, item)}
              onClick={toggleCardPick}
              className="flex-1 min-w-0 flex flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 rounded"
            >
              {item.image && (
                <img loading="lazy"
                    src={item.image}
                    alt={item.imageDecorative ? '' : (imageDescription || item.content || '')}
                    className="object-contain rounded bg-white/50"
                    style={{ width: _imgPx + 'px', height: _imgPx + 'px', maxWidth: '100%' }}
                    decoding="async"
                />
              )}
              <p className={item.image ? (isLongTextCard ? "text-sm font-bold leading-snug text-slate-800" : "text-xs font-bold text-center leading-tight text-slate-800") : "text-sm font-bold text-slate-800 text-center leading-snug"} style={isLongTextCard ? { textAlign: 'start', overflowWrap: 'anywhere', width: '100%' } : undefined}>{item.content}</p>
            </div>
            <SpeakButton text={item.content} size={11} />
          </div>
        ) : item.image ? (
            <div className="flex flex-col items-center gap-2">
                {/* Card visual: base 64px (w-16 h-16) scaled by host's
                    conceptSortImageScale slider via the imageScale prop. Inline
                    width/height override the Tailwind size classes so the
                    slider feels live during play. */}
                <img loading="lazy"
                    src={item.image}
                    alt={item.imageDecorative ? '' : (imageDescription || item.content || '')}
                    className="object-contain rounded bg-white/50"
                    style={{ width: _imgPx + 'px', height: _imgPx + 'px', maxWidth: '100%' }}
                    decoding="async"
                />
                <div className="flex items-center gap-1" style={isLongTextCard ? { flexDirection: 'column', width: '100%' } : undefined}>
                    <p className={isLongTextCard ? "text-sm font-bold leading-snug text-slate-800" : "text-xs font-bold text-center leading-tight text-slate-800"} style={isLongTextCard ? { textAlign: 'start', overflowWrap: 'anywhere', width: '100%' } : undefined}>{item.content}</p>
                    <SpeakButton text={item.content} size={11} />
                </div>
            </div>
        ) : (
            <div className="flex items-center justify-center gap-1.5" style={isLongTextCard ? { flexDirection: 'column' } : undefined}>
                <p className="text-sm font-bold text-slate-800 text-center leading-snug" style={isLongTextCard ? { textAlign: 'start', overflowWrap: 'anywhere', width: '100%' } : undefined}>{item.content}</p>
                <SpeakButton text={item.content} size={11} />
            </div>
        )}
        {isPlaced && isInteractiveCard && (
            <div className="mt-2 w-full min-w-0">
                <button
                    type="button"
                    data-concept-sort-reason-toggle={item.id}
                    aria-expanded={isReasonOpen}
                    aria-controls={reasonPanelId}
                    aria-label={`${cardReasonTrimmed ? tr('concept_sort.edit_placement_reason', 'Edit why this fits here') : tr('concept_sort.placement_reason_prompt', 'Why does this fit here?')} — ${item.content}${reasonRequested && !cardReasonTrimmed ? `. ${tr('concept_sort.placement_reason_requested', 'Teacher asked')}` : ''}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (isReasonOpen) {
                            setOpenReasonItemId(null);
                        } else {
                            setOpenReasonItemId(item.id);
                            pendingConceptFocusRef.current = { reasonInputId: item.id };
                        }
                    }}
                    className="w-full min-h-11 px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white/90 hover:bg-indigo-50 text-xs font-semibold text-indigo-800 text-start flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                    <span className="truncate">
                        <span aria-hidden="true">{cardReasonTrimmed ? '✓ ' : '✎ '}</span>
                        {cardReasonTrimmed
                            ? tr('concept_sort.placement_reason_saved_toggle', 'Why does this fit here? (Note added)')
                            : tr('concept_sort.placement_reason_prompt', 'Why does this fit here?')}
                    </span>
                    {!cardReasonTrimmed && (
                        <span data-concept-sort-reason-requested={reasonRequested ? item.id : undefined} className={reasonRequested ? "text-xs font-bold text-indigo-900 shrink-0" : "text-xs font-normal text-slate-600 shrink-0"}>
                            {reasonRequested ? tr('concept_sort.placement_reason_requested', 'Teacher asked') : tr('common.optional', 'Optional')}
                        </span>
                    )}
                </button>
                {!isReasonOpen && cardReasonTrimmed && (
                    <p
                        data-concept-sort-reason-summary={item.id}
                        className="mt-1 px-2.5 py-1.5 rounded-lg bg-white/90 border border-indigo-100 text-xs text-slate-800 text-start leading-snug break-words"
                    >
                        <span className="font-bold text-indigo-900">{tr('concept_sort.your_reason_label', 'Your note')}: </span>
                        {cardReasonTrimmed}
                    </p>
                )}
                {isReasonOpen && (
                    <div
                        ref={reasonPanelRef}
                        id={reasonPanelId}
                        data-concept-sort-reason-panel={item.id}
                        className="mt-1.5 p-2.5 rounded-lg border border-indigo-300 bg-white text-start space-y-2"
                    >
                        <label
                            htmlFor={reasonInputId}
                            className="block text-xs font-bold text-indigo-900"
                        >
                            {tr('concept_sort.placement_reason_prompt', 'Why does this fit here?')}
                            {placedBucketLabel ? ` (${placedBucketLabel})` : ''}
                        </label>
                        <textarea
                            id={reasonInputId}
                            required={requireReasons} data-concept-sort-reason-input={item.id}
                            rows={2}
                            maxLength={500}
                            value={cardReasonRaw}
                            onChange={(e) => handlePlacementReasonChange(item.id, e.target.value)}
                            placeholder={reasonRequested ? tr('concept_sort.placement_reason_requested_placeholder', 'Connect a clue from this card to the category rule...') : tr('concept_sort.placement_reason_placeholder', 'Optional: connect a clue from this card to the category rule...')}
                            className="w-full text-xs border border-slate-300 rounded-md p-2 text-slate-800 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                        />
                        {reasonCrisisMsg && (
                            <div role="alert" data-cs-reason-crisis="true" className="rounded border border-rose-300 bg-rose-50 p-2 text-xs font-semibold text-rose-900">
                                {reasonCrisisMsg}
                            </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-slate-600">
                                {requireReasons ? reasonNeeded : reasonRequested ? tr('concept_sort.placement_reason_requested_hint', 'Your teacher asked for a reason on this card. It does not change your score.') : tr('concept_sort.placement_reason_optional_hint', 'Optional note — never required to sort')}
                            </span>
                            <div className="flex items-center gap-1.5">
                                {cardReasonTrimmed && (
                                    <button
                                        type="button"
                                        data-concept-sort-reason-clear={item.id}
                                        onClick={() => handlePlacementReasonChange(item.id, '')}
                                        aria-label={`${tr('common.clear', 'Clear')} — ${item.content}`}
                                        className="min-h-11 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                    >
                                        {tr('common.clear', 'Clear')}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    data-concept-sort-reason-done={item.id}
                                    onClick={() => {
                                        setOpenReasonItemId(null);
                                        pendingConceptFocusRef.current = { reasonToggleId: item.id };
                                    }}
                                    aria-label={`${tr('common.done', 'Done')} — ${item.content}`}
                                    className="min-h-11 px-3 py-1 rounded bg-indigo-700 hover:bg-indigo-800 text-xs font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                >
                                    {tr('common.done', 'Done')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )}
        {isPlaced && !isInteractiveCard && cardReasonTrimmed && (
            <div
                data-concept-sort-reason-summary={item.id}
                className="mt-2 w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-white/90 border border-indigo-200 text-xs text-slate-800 text-start leading-snug break-words"
            >
                <span className="font-bold text-indigo-900">{tr('concept_sort.your_reason_label', 'Your note')}: </span>
                {cardReasonTrimmed}
            </div>
        )}
        {isChecked && item.currentContainer !== null && item.currentContainer !== item.categoryId && (
             <>
               <div data-gm-end-neg="2" className="absolute -top-2 -end-2 bg-red-700 text-white rounded-full p-0.5"><X size={12}/></div>
               <div className="mt-1 text-xs font-bold text-red-800 text-center leading-tight">
                 ✗ → {buckets.find(b => b.id === item.categoryId)?.label}
               </div>
               {!authoredExplanation && onExplainIncorrect && !studentAiOff && (() => {
                 const whyLabel = explanations[item.id] === 'loading' ? (t('concept_sort.why_loading') || '…') : (explanations[item.id] ? (t('concept_sort.why_hide') || 'Hide why') : (t('concept_sort.why_label') || 'Why?'));
                 const whyAria = explanations[item.id] === 'loading'
                   ? (t('games.explain_loading_aria') || 'Loading explanation')
                   : explanations[item.id]
                     ? `${whyLabel} — ${item.content}`
                     : (t('games.explain_incorrect_aria') || 'Why? Explain why this was incorrect');
                 return (
                 <button type="button"
                   onClick={(e) => { e.stopPropagation(); handleExplainClick(item); }}
                   className="mt-1 w-full min-h-11 text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-white border border-indigo-200 hover:border-indigo-400 rounded px-1.5 py-1 transition-colors"
                   aria-expanded={Boolean(explanations[item.id] && explanations[item.id] !== 'loading')}
                   aria-label={whyAria}
                 >
                   {whyLabel}
                 </button>
                 );
               })()}
               {!authoredExplanation && explanations[item.id] && explanations[item.id] !== 'loading' && (
                 <div className="mt-1 p-1.5 bg-indigo-50 border border-indigo-200 rounded text-xs text-indigo-900 leading-snug text-start">
                   {explanations[item.id]}
                 </div>
               )}
             </>
        )}
        {isChecked && item.currentContainer === item.categoryId && (
             <>
               <div data-gm-end-neg="2" className="absolute -top-2 -end-2 bg-green-700 text-white rounded-full p-0.5"><CheckCircle2 size={12}/></div>
               <div className="mt-1 text-xs font-bold text-green-800 text-center">✓</div>
             </>
        )}
        {canReview && authoredExplanation && (
            <details
                data-concept-sort-authored-feedback={item.id}
                data-help-key="concept_sort_authored_explanation"
                className="mt-2 w-full min-w-0 rounded border border-indigo-200 bg-white text-sm text-indigo-900 text-start"
                style={{ overflowWrap: 'anywhere' }}
                onClick={(e) => e.stopPropagation()}
            >
                <summary className="cursor-pointer rounded px-3 py-2 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
                    {gameMessage(t, 'concept_sort.why_label', 'Why?')}
                </summary>
                <p data-sort-explanation-text className="px-3 pb-3 leading-relaxed whitespace-pre-wrap">{authoredExplanation}</p>
            </details>
        )}
      </div>
    );
  };
  const selectedCard = keyboardSelectedItemId == null ? null : items.find(i => i.id === keyboardSelectedItemId);
  const deckItems = useMemo(() => items.filter(i => i.currentContainer === null), [items]);
  const resolveBucketStyles = (rawColor) => {
      const fallbackKey = 'blue';
      if (!rawColor) return bucketColorMap[fallbackKey];
      const cleaned = String(rawColor).replace(/^bg-/, '').replace(/-\d+$/, '').trim().toLowerCase();
      if (bucketColorMap[cleaned]) return bucketColorMap[cleaned];
      if (typeof console !== 'undefined' && console.warn) {
          console.warn('[ConceptSort] Unknown bucket color:', rawColor, '— falling back to blue');
      }
      return bucketColorMap[fallbackKey];
  };
  useEffect(() => {
      const el = deckScrollRef.current;
      if (!el) return;
      const checkScroll = () => {
          setDeckCanScrollRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
          setDeckCanScrollLeft(el.scrollLeft > 4);
      };
      checkScroll();
      el.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll);
      return () => {
          el.removeEventListener('scroll', checkScroll);
          window.removeEventListener('resize', checkScroll);
      };
  }, [deckItems.length, isDeckCollapsed]);
  const canAddCard = allowAddItems && !studentAiOff && !!onGenerateItem && !isChecked;
  React.useLayoutEffect(() => {
      if (canAddCard || !isAdding) return;
      // A teacher can turn off additions with a card request still in flight.
      boardRevision.current += 1;
      setIsAdding(false);
      setNewItemText('');
  }, [canAddCard, isAdding]);
  const showCardRow = !isChecked && (deckItems.length > 0 || canAddCard);
  const placementSummary = recallText(t, 'games.progress.sorted', '{correct} of {total} cards sorted correctly', {
      correct: items.length - incorrectPlacedCount, total: items.length,
  });
  // Auto-hide the keyboard tip after 15 seconds if user never engages with it.
  useEffect(() => {
      if (hasUsedKeyboardCard || hintAutoHidden) return;
      const id = setTimeout(() => setHintAutoHidden(true), 15000);
      return () => clearTimeout(id);
  }, [hasUsedKeyboardCard, hintAutoHidden]);
  return (
    <div ref={conceptSortDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="concept-sort-game-title" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col${useReducedMotion() ? '' : ' animate-in motion-reduce:animate-none fade-in duration-300'}`} data-help-key="concept_sort_game">
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</div>
      <div data-game-header="true" className="p-4 bg-indigo-600 text-white flex justify-between items-center shrink-0 shadow-md z-20" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
            <h3 id="concept-sort-game-title" className="font-bold text-lg flex items-center gap-2" data-help-key="concept_sort_header">
                <Filter size={20} className="text-yellow-300"/> {t('concept_sort.title')}
            </h3>
            {!isWon && <p className="text-xs text-indigo-100">{tr('games.progress.sort_intro', 'Choose a card, then a group. You can also drag it.')}</p>}
        </div>
        <div className="flex items-center gap-4">
            <div hidden={!!recall} style={recall ? { display: 'none' } : undefined} data-cs-score-pill="true" className="bg-indigo-800/50 px-4 py-1.5 rounded-full border border-indigo-500 flex items-center gap-2">
                <Trophy size={14} className="text-yellow-300"/>
                <span className="font-bold text-sm">{gamePointsLabel(t, score)}</span>
            </div>
            <GameThemeToggle />
            <span data-game-help-slot="" className="empty:hidden" />
            <button ref={conceptSortCloseRef} type="button" onClick={onClose} className="min-w-11 min-h-11 inline-flex items-center justify-center hover:bg-indigo-500 rounded-full transition-colors focus:ring-2 focus:ring-white" aria-label={t('concept_sort.close_aria')}><X size={24} aria-hidden="true"/></button>
        </div>
      </div>
      <div
          data-sort-board
          className="flex-grow min-h-0 overflow-y-auto p-6 relative"
          style={{ paddingBottom: '24px' }}
      >
           {unplayable && (
               <div role="alert" data-concept-sort-unplayable="true" className="max-w-xl mx-auto mt-8 p-6 bg-amber-50 border-2 border-amber-300 rounded-xl text-center text-amber-900">
                   <p className="font-bold">{t('concept_sort.not_playable_title') || 'This sort is not ready to play yet.'}</p>
                   <p className="text-sm mt-2">{t('concept_sort.not_playable_body') || 'It needs at least one category and one card that belongs to it. A teacher can fix it in the review panel.'}</p>
               </div>
           )}
           {requireReasons && !isChecked && !unplayable && !recall && <p data-cs-required className="mb-3 rounded-xl bg-indigo-50 p-3 text-sm font-semibold text-indigo-900">{reasonNeeded}</p>}
           {recall && <OrganizerRecall t={t} challenge={recall} onBack={() => setRecall(null)} />}
           <div ref={menuRef} hidden={!!recall} style={recall ? { display: 'none' } : undefined} className="flex flex-wrap justify-center gap-6 mb-12 min-h-[300px]">
               {!unplayable && buckets.map((bucket) => {
                   const styles = resolveBucketStyles(bucket.color);
                   return (
                       <div
                            key={bucket.id}
                            data-help-key="concept_sort_bucket"
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, bucket.id)}
                            className={`flex-1 min-w-[250px] max-w-sm bg-slate-100 rounded-xl border-2 border-dashed transition-all p-4 flex flex-col ${isChecked ? 'border-slate-300' : draggedItem ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}`}
                       >
                           <div data-cs-bucket-header="true" className={`flex items-center justify-center gap-2 text-center p-3 rounded-lg font-bold mb-4 shadow-sm border ${styles.bg} ${styles.text} ${styles.border}`}>
                               <span>{bucket.label}</span>
                               <SpeakButton text={bucket.label} size={12} />
                           </div>
                           {typeof bucket.sortHint === 'string' && bucket.sortHint && (bucket.hintOnDemand ?
                       <details data-cs-hint className="mb-2 rounded-lg bg-white px-3 text-start text-sm text-slate-800">
                         <summary className="min-h-11 cursor-pointer py-3 font-bold">{tr('resource_nav.adjust.category_hint', 'Category hint')}</summary>
                         <p className="pb-2"><bdi>{bucket.sortHint}</bdi> <SpeakButton text={bucket.sortHint} size={12} /></p>
                       </details> :
                       <p data-cs-hint className="mb-2 text-sm text-slate-800"><bdi>{bucket.sortHint}</bdi> <SpeakButton text={bucket.sortHint} size={12} /></p>)}
                   {typeof bucket.sortExample === 'string' && bucket.sortExample && <p data-cs-example className="mb-2 rounded-lg bg-teal-50 p-2 text-sm text-teal-950">
                     <b>{tr('resource_nav.adjust.model', 'Example only')}</b> · <bdi>{bucket.sortExample}</bdi> <SpeakButton text={bucket.sortExample} size={12} />
                   </p>}
                   <div className="flex-grow space-y-2 min-h-[100px]">
                               {items.filter(i => i.currentContainer === bucket.id).map(item => <React.Fragment key={item.id}>{renderCard(item)}</React.Fragment>)}
                               {items.filter(i => i.currentContainer === bucket.id).length === 0 && (
                                   <div className="text-center text-slate-600 text-xs italic py-8">{t('concept_sort.drop_placeholder')}</div>
                               )}
                           </div>
                           {keyboardSelectedItemId != null && (
                               <button type="button"
                                    data-move-here="true"
                                    dir="auto"
                                    onClick={() => handleKeyboardMove(bucket.id)}
                                    onKeyDownCapture={(e) => {
                                      if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                                      if (e.key === 'Escape') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        const selId = keyboardSelectedItemId;
                                        setKeyboardSelectedItemId(null);
                                        pendingConceptFocusRef.current = { itemId: selId };
                                        setAnnouncement(t('concept_sort.announce.move_cancelled') || 'Move cancelled.');
                                      }
                                    }}
                                    className="w-full mt-2 py-2 bg-indigo-100 text-indigo-800 font-bold text-xs rounded-lg border-2 border-indigo-200 hover:bg-indigo-200 hover:border-indigo-300 px-2 break-words focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                               >
                                   {recallText(t, 'games.progress.place', 'Move “{item}” to {group}', { item: selectedCard?.content || tr('games.progress.card', 'Card'), group: bucket.label })}
                               </button>
                           )}
                       </div>
                   );
               })}
           </div>
           {isWon && !recall && !useReducedMotion() && <ConfettiExplosion />}
           {isWon && !recall && (
             <GameReviewScreen
               score={score}
               title={t('concept_sort.title')}
               progress={{ firstCheck: firstCheckRef.current, attempts }}
               items={items.map(i => {
                 const missed = firstMissesRef.current?.find(p => p.itemId === i.id);
                   const finalGroup = buckets.find(b => b.id === i.categoryId)?.label || i.categoryId;
                   const noteText = String(placementReasons[String(i.id)] || i.placementReason || '').trim();
                 return {
                   label: i.content,
                   detail: missed
                           ? [tr('games.progress.before', 'First placed in'), missed.placedCategoryLabel, '·', tr('games.progress.now', 'Now in'), finalGroup].join(' ')
                           : finalGroup,
                   note: noteText ? `${tr('concept_sort.your_reason_label', 'Your note')}: ${noteText}` : undefined,
                   status: i.currentContainer === i.categoryId ? 'correct' : 'incorrect'
                 };
               })}
               focusOnMount
               onRecall={challenge ? () => setRecall(challenge) : undefined}
               onPlayAgain={reset}
               onClose={onClose}
               t={t}
             />
           )}
      </div>
      <div
                hidden={unplayable || isWon}
                data-help-key="concept_sort_deck"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, null)}
                className={`bg-white border-t border-slate-200 shrink-0 p-4 z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] transition-colors duration-300 ${isChecked ? '' : 'hover:bg-slate-50'}`}
                style={{ maxHeight: '48vh', overflowY: 'auto' }}
            >
               <div className="max-w-6xl mx-auto relative">
                   <div className="flex justify-between items-start mb-2" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                       <div className="flex items-center gap-3 flex-wrap">
                           <h4 className="text-sm font-bold text-slate-700">
                               {isChecked ? placementSummary : showCardRow ? <>{t('concept_sort.unsorted_cards')} ({deckItems.length})</> : tr('games.progress.ready', 'All cards placed. Ready to check?')}
                           </h4>
                           {/* Collapse hides the CARD ROW only - the heading, its count and the
                               drop target all stay, so a collapsed deck still accepts a card
                               and still says how many are left to sort. */}
                           <button type="button"
                               hidden={!showCardRow}
                               style={!showCardRow ? { display: 'none' } : undefined}
                               onClick={() => setIsDeckCollapsed(v => !v)}
                               aria-expanded={!isDeckCollapsed}
                               aria-controls="concept-sort-deck-cards"
                               className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500"
                               title={isDeckCollapsed
                                   ? (t('concept_sort.deck_expand_hint') || 'Show the unsorted cards again')
                                   : (t('concept_sort.deck_collapse_hint') || 'Hide the cards to see more of your sorted work')}
                           >
                               <span aria-hidden="true">{isDeckCollapsed ? '▲' : '▼'}</span>
                               {isDeckCollapsed
                                   ? (t('concept_sort.deck_expand') || 'Show cards')
                                   : (t('concept_sort.deck_collapse') || 'Hide cards')}
                           </button>
                           {keyboardSelectedItemId != null && !hasUsedKeyboardCard && (
                               <span className="text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                                   {t('concept_sort.pick_category_hint') || 'Now pick a category to drop this card into.'}
                               </span>
                           )}
                           {showCardRow && keyboardSelectedItemId == null && !hasUsedKeyboardCard && !hintAutoHidden && items.length > 0 && (
                               <span className="text-xs text-slate-600 italic">
                                   {t('concept_sort.keyboard_tip') || 'Tip: press Enter on a card to sort with the keyboard.'}
                               </span>
                           )}
                           {attempts > 0 && !isChecked && (
                               <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                   {t('concept_sort.try_number', { n: attempts + 1 }) || `Try ${attempts + 1}`}{bestScore > 0 ? ` · ${t('timeline.game.best') || 'Best'}: ${gamePointsLabel(t, bestScore)}` : ''}
                               </span>
                           )}
                           {imageFailCount > 0 && (
                               <span className="text-xs font-medium text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">
                                   {t('concept_sort.visuals_missing', { count: imageFailCount }) || `${imageFailCount} card visual(s) couldn't load. Showing text only.`}
                               </span>
                           )}
                           {orphanCount > 0 && !unplayable && (
                               <span data-concept-sort-orphans="true" className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">
                                   {t('concept_sort.orphans_left_out', { count: orphanCount }) || `${orphanCount} card(s) left out: no matching category.`}
                               </span>
                           )}
                       </div>
                       <div className="flex gap-2 items-center" style={{ flexWrap: 'wrap' }}>
                           {/* Live image-size slider — visible during play so the
                               teacher (or a sensory-sensitive student) can dial
                               card visuals up/down without leaving the activity.
                               Only shown when the host wired onImageScaleChange
                               AND the deck actually has any images to scale. */}
                           {typeof onImageScaleChange === 'function' && items.some(i => i.image) && (
                               <div data-cs-scale-pill="true" className="flex items-center gap-2 px-2 py-1 bg-slate-50 border border-slate-200 rounded-full">
                                   <span className="text-xs font-bold text-slate-600 uppercase tracking-wider hidden sm:inline">{t('concept_sort.image_size_word') || 'Size'}</span>
                                   <input
                                       type="range"
                                       min="0.5"
                                       max="2.5"
                                       step="0.05"
                                       value={_imgScale}
                                       onChange={(e) => onImageScaleChange(parseFloat(e.target.value) || 1.0)}
                                       aria-label={`${t('concept_sort.image_scale_label') || 'Card image size'}, ${_imgScale.toFixed(2)} times`}
                                       aria-valuetext={`${_imgScale.toFixed(2)}×`}
                                       className="w-20 sm:w-28 accent-indigo-600"
                                   />
                                   <span className="text-xs font-mono text-indigo-700 min-w-[2.5em] text-end">{_imgScale.toFixed(2)}×</span>
                               </div>
                           )}
                           <button type="button"
                                data-help-key="concept_sort_reset"
                                onClick={reset}
                                className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-400 transition-colors"
                                aria-label={t('concept_sort.reset_board')}
                           >
                               {t('concept_sort.reset_board')}
                           </button>
                           <button type="button"
                               aria-label={t('common.check_answers')}
                                aria-description={missingReasons.length ? reasonNeeded : undefined}
                       data-help-key="concept_sort_check_answers" hidden={isChecked}
                                onClick={checkAnswers}
                                disabled={unplayable || isChecked || items.some(i => i.currentContainer === null)}
                                className="px-6 py-1.5 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                           >
                               {t('concept_sort.check_answers')}
                           </button>
                           {isChecked && incorrectPlacedCount > 0 && (
                               <button type="button"
                                   data-help-key="concept_sort_retry_incorrect"
                                   onClick={retryIncorrect}
                                   className="px-4 py-1.5 rounded-full text-xs font-bold bg-amber-700 text-white hover:bg-amber-800 shadow-md transition-colors"
                                   aria-label={(t('concept_sort.retry_incorrect') || 'Fix the {count} incorrect').replace('{count}', String(incorrectPlacedCount))}
                               >
                                   {(t('concept_sort.retry_incorrect') || 'Fix the {count} incorrect').replace('{count}', String(incorrectPlacedCount))}
                               </button>
                           )}
                       </div>
                   </div>
                   <div id="concept-sort-deck-cards" ref={deckScrollRef} hidden={!showCardRow || isDeckCollapsed}
                       style={{ display: !showCardRow || isDeckCollapsed ? 'none' : undefined, maxHeight: 'min(32vh, 300px)', overflowY: 'auto', alignItems: 'flex-start' }}
                       className="flex gap-3 overflow-x-auto pb-4 pt-2 px-1 custom-scrollbar min-h-[140px] relative">
                       {canAddCard && (<div data-cs-add-card="true" className="min-w-[160px] w-[160px] h-[120px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center p-3 shrink-0 hover:border-indigo-300 transition-colors group">
                           {isAdding ? (
                               <div className="text-center text-indigo-700 text-xs font-bold animate-pulse motion-reduce:animate-none">{t('concept_sort.generating_item')}</div>
                           ) : (
                               <>
                                   <input
                                       data-help-key="concept_sort_add_item"
                                       type="text"
                                       value={newItemText}
                                       onChange={(e) => setNewItemText(e.target.value)}
                                       onKeyDown={(e) => e.key === 'Enter' && !e.isComposing && !e.nativeEvent?.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey && handleAddItem()}
                                       placeholder={t('concept_sort.add_item_placeholder')}
                                       className="w-full text-xs text-center p-1 bg-transparent border-b border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 mb-2"
                                       aria-label={t('concept_sort.add_item_placeholder')}
                                   />
                                    <button type="button" aria-label={t('common.add')}
                                        onClick={handleAddItem}
                                        disabled={!newItemText.trim()}
                                        className="bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50 rounded-full p-1.5 shadow-sm disabled:opacity-50"
                                        data-help-key="concept_sort_add_btn"
                                    >
                                       <Plus size={16}/>
                                   </button>
                               </>
                           )}
                       </div>)}
                       {deckItems.map(item => (
                           <div key={item.id} className="shrink-0 w-[160px]" style={String(item.content || '').length > 80 ? { width: 'min(280px, calc(100vw - 48px))' } : undefined}>
                               {renderCard(item)}
                           </div>
                       ))}
                       {deckItems.length === 0 && !isChecked && (
                           <div className="text-slate-600 italic font-bold text-sm mt-4 text-center w-full">
                               {t('concept_sort.word_bank_empty')}
                           </div>
                       )}
                   </div>
                   {showCardRow && !isDeckCollapsed && deckCanScrollLeft && (
                       <button type="button"
                           onClick={() => {
                               const el = deckScrollRef.current;
                               if (el) el.scrollBy({ left: -300, behavior: useReducedMotion() ? 'auto' : 'smooth' });
                           }}
                           className="absolute left-2 top-1/2 -translate-y-1/2 bg-white border border-slate-400 rounded-full w-8 h-8 flex items-center justify-center shadow-md hover:bg-slate-50 text-slate-600"
                           aria-label={t('games.scroll_deck_left_aria') || 'Scroll deck left'}
                       >
                           ‹
                       </button>
                   )}
                   {showCardRow && !isDeckCollapsed && deckCanScrollRight && (
                       <button type="button"
                           onClick={() => {
                               const el = deckScrollRef.current;
                               if (el) el.scrollBy({ left: 300, behavior: useReducedMotion() ? 'auto' : 'smooth' });
                           }}
                           className="absolute right-2 top-1/2 -translate-y-1/2 bg-white border border-slate-400 rounded-full w-8 h-8 flex items-center justify-center shadow-md hover:bg-slate-50 text-slate-600"
                           aria-label={t('games.scroll_deck_right_aria') || 'Scroll deck right to see more cards'}
                       >
                           ›
                       </button>
                   )}
               </div>
      </div>
    </div>
  );
});
const BOTH_TRANSLATIONS = { English: 'Both', Spanish: 'Ambos', French: 'Les deux', Arabic: 'كلاهما', Chinese: '两者', Japanese: '両方', Korean: '둘 다', Portuguese: 'Ambos', German: 'Beide', Italian: 'Entrambi', Russian: 'Оба', Hindi: 'दोनों', Turkish: 'Her ikisi', Vietnamese: 'Cả hai', Thai: 'ทั้งสอง', Hebrew: 'שניהם', Swahili: 'Zote mbili', Dutch: 'Beide', Polish: 'Oba', Ukrainian: 'Обидва' };
// Shared anti-score-farming economics for drag-sort games. A first-try correct
// placement earns 20; a correction after a mistake earns 5, offsetting
// the prior -5; already-awarded items cannot award again.
const makeSortScoreTracker = () => {
  const missed = new Set();
  const awarded = new Set();
  return {
    correct(id) { if (awarded.has(id)) return 0; awarded.add(id); return missed.has(id) ? 5 : 20; },
    incorrect(id) { missed.add(id); return -5; },
  };
};

// Reminders describe a sorting strategy, never the item's answer. Keep this
// helper independent of item content and correct destinations, including for
// screen-reader feedback and repeated attempts.
const getDiagramSortHint = (t, gameKey, level = 1) => {
  const reminders = {
    venn: "Check each circle's rule. Does this item fit one group or both?",
    causeEffect: 'Ask what made something happen and what happened as a result.',
    tchart: 'Read both column headings. Which feature of this item helps you decide where it fits?',
    conceptMapSort: 'Compare the item with the main idea of each branch. Look for a meaningful connection.',
    outlineSort: 'Read each heading and ask which main idea this detail supports.',
    fishboneSort: 'Think about the kind of cause this item describes, then compare the category headings.',
    problemSolutionSort: 'Ask which solution this detail helps explain or carry out.',
    frayerSort: 'Decide whether the item defines the idea, describes a feature, gives an example, or gives a non-example.',
    seeThinkWonderSort: 'Separate what you can observe, what you infer, and what you are still wondering about.',
    storyMapSort: "Think about the item's role in the story, then compare the section headings.",
    generic: 'Read the headings and compare the item with the main idea of each group.',
  };
  const steps = {
    venn: 'Test one circle at a time. Explain why each rule does or does not fit this item.',
    causeEffect: "Try the sentence '___ happened because ___.' Which part does this item describe?",
    tchart: 'Name one feature of this item. Compare that feature with each column heading.',
    conceptMapSort: "Try saying 'This belongs with ___ because ___.' Look for a connection to each branch.",
    outlineSort: "Try saying 'This detail helps explain ___.' Compare your idea with each heading.",
    fishboneSort: 'How could this item help cause the problem? Compare that explanation with each heading.',
    problemSolutionSort: 'What would this detail help someone do? Compare that action with each solution.',
    frayerSort: 'Does it tell what the idea means, what it is like, or whether something is an example?',
    seeThinkWonderSort: 'Is this something you can observe, an explanation to support with evidence, or a question to explore?',
    storyMapSort: 'Retell the story in order. What job does this item do in that retelling?',
    generic: 'Name a feature of this item, then explain how it connects to each heading.',
  };
  const key = Object.prototype.hasOwnProperty.call(reminders, gameKey) ? gameKey : 'generic';
  if (level >= 2) return gameMessage(t, `games.sort_steps.${key}`, steps[key]);
  return gameMessage(t, `games.sort_reminders.${key}`, reminders[key]);
};

// Help is free and untimed. Only an incorrect placement advances that card's
// support, and every new round discards the previous round's mistake history.
const useDiagramSortHints = (t, gameKey) => {
  const [level, setLevel] = useState(0);
  const mistakesRef = useRef(new Map());
  const lastItemRef = useRef(null);
  const clear = useCallback(() => {
    setLevel(0);
    lastItemRef.current = null;
  }, []);
  const reset = useCallback(() => {
    mistakesRef.current.clear();
    clear();
  }, [clear]);
  const showMistake = (itemId) => {
    const count = (mistakesRef.current.get(itemId) || 0) + 1;
    mistakesRef.current.set(itemId, count);
    lastItemRef.current = itemId;
    const nextLevel = count >= 2 ? 2 : 1;
    setLevel(nextLevel);
    return getDiagramSortHint(t, gameKey, nextLevel);
  };
  const toggle = (selectedItemId) => {
    if (level > 0) {
      setLevel(0);
      return gameMessage(t, 'games.sort_support.tip_hidden', 'Sorting tip hidden.');
    }
    const itemId = selectedItemId || lastItemRef.current;
    const nextLevel = (mistakesRef.current.get(itemId) || 0) >= 2 ? 2 : 1;
    setLevel(nextLevel);
    return getDiagramSortHint(t, gameKey, nextLevel);
  };
  return { isOpen: level > 0, text: getDiagramSortHint(t, gameKey, level), clear, reset, showMistake, toggle };
};

const DiagramSortTipButton = ({ hints, onToggle, t, tipId, variant = 'header' }) => { if (typeof t === 'function') _alloW2DTFn = t;
  const cls = variant === 'surface'
    ? (hints.isOpen
        ? 'min-h-11 px-3 py-1.5 rounded-full border border-amber-500 bg-amber-100 text-amber-950 font-bold text-xs flex items-center gap-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2'
        : 'min-h-11 px-3 py-1.5 rounded-full border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs flex items-center gap-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2')
    : (hints.isOpen
        ? 'min-h-11 px-3 py-1.5 rounded-full border border-amber-300 bg-amber-100 text-amber-950 font-bold text-xs flex items-center gap-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-white'
        : 'min-h-11 px-3 py-1.5 rounded-full border border-white/40 bg-slate-950/30 hover:bg-slate-950/45 text-amber-100 font-bold text-xs flex items-center gap-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-white');
  return (
    <button type="button" data-diagram-sort-tip="" onClick={onToggle}
      aria-expanded={hints.isOpen} aria-controls={hints.isOpen ? tipId : undefined}
      className={cls}>
      <HelpCircle className="shrink-0" size={15} aria-hidden="true" />
      <span>{hints.isOpen ? gameMessage(t, 'games.sort_support.hide_tip', 'Hide tip') : gameMessage(t, 'games.sort_support.show_tip', 'Sorting tip')}</span>
    </button>
  );
};

const DiagramSortTipBanner = ({ hints, tipId }) => {
  if (!hints || !hints.isOpen) return null;
  return (
    <div data-diagram-sort-help="" style={{ width: 'calc(100% - 2rem)', maxWidth: '38rem', flexShrink: 0, alignSelf: 'center', margin: '0.5rem auto 0.25rem' }}>
      <div id={tipId} data-diagram-sort-hint="" className="bg-amber-100 border-2 border-amber-400 text-amber-900 px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm" style={{ overflowWrap: 'anywhere' }}>
        {hints.text}
      </div>
    </div>
  );
};

const DiagramSortTip = ({ hints, onToggle, t }) => { if (typeof t === 'function') _alloW2DTFn = t;
  const tipId = React.useId();
  return (
    <div data-diagram-sort-help="" style={{ width: 'calc(100% - 2rem)', maxWidth: '36rem', flexShrink: 0, alignSelf: 'center', margin: '0.5rem auto' }}>
      <button type="button" data-diagram-sort-tip="" onClick={onToggle}
        aria-expanded={hints.isOpen} aria-controls={hints.isOpen ? tipId : undefined}
        className="min-h-11 px-3 py-2 rounded-lg border border-amber-400 bg-amber-50 text-amber-900 font-bold text-sm flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2">
        <HelpCircle className="shrink-0" size={16} aria-hidden="true" />
        {hints.isOpen ? gameMessage(t, 'games.sort_support.hide_tip', 'Hide tip') : gameMessage(t, 'games.sort_support.show_tip', 'Sorting tip')}
      </button>
      {hints.isOpen && <div id={tipId} data-diagram-sort-hint="" className="mt-2 bg-amber-100 border-2 border-amber-400 text-amber-900 px-4 py-3 rounded-xl font-bold text-sm" style={{ overflowWrap: 'anywhere' }}>
        {hints.text}
      </div>}
    </div>
  );
};

const VennGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, titles = { setA: { text: "Set A" }, setB: { text: "Set B" } }, primaryLanguage = "English" }) => {
  const { t } = useContext(LanguageContext);
  const sortHints = useDiagramSortHints(t, 'venn');
  const reducedMotion = useReducedMotion();
  const scoreTrackerRef = useRef(null);
  if (!scoreTrackerRef.current) scoreTrackerRef.current = makeSortScoreTracker();
  const [items, setItems] = useState([]);
  const [score, setScore] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [activeDropZone, setActiveDropZone] = useState(null);
  const [gameLang, setGameLang] = useState('primary');
  const [keyboardSelectedItemId, setKeyboardSelectedItemId] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const moveMenuRef = useRef(null);
  const vennDialogRef = useRef(null);
  const vennCloseRef = useRef(null);
  const vennVictoryRef = useRef(null);
  const vennPlayAgainRef = useRef(null);
  useGameDialogFocus(vennDialogRef, vennCloseRef, onClose);
  useEffect(() => { if (isWon) vennPlayAgainRef.current?.focus(); }, [isWon]);
  useEffect(() => {
      if (keyboardSelectedItemId && moveMenuRef.current) {
          const firstBtn = moveMenuRef.current.querySelector('button');
          if (firstBtn) firstBtn.focus();
      }
  }, [keyboardSelectedItemId]);
  useEffect(() => {
    if (!data) return;
    const normalize = (item, zone) => {
        const text = item && typeof item === 'object' ? String(item.text || item.label || item.name || item.title || '') : String(item ?? '');
        const translation = item && typeof item === 'object' ? (item.translation || null) : null;
        return {
            id: `v-${Math.random().toString(36).substr(2,9)}`,
            text,
            translation,
            correctZone: zone,
            currentZone: 'bank',
        };
    };
    const allItems = [
        ...(Array.isArray(data.setA) ? data.setA : []).filter(i => i != null).map(i => normalize(i, 'setA')),
        ...(Array.isArray(data.setB) ? data.setB : []).filter(i => i != null).map(i => normalize(i, 'setB')),
        ...(Array.isArray(data.shared) ? data.shared : []).filter(i => i != null).map(i => normalize(i, 'shared'))
    ].filter(entry => entry.text.trim());
    for (let i = allItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allItems[i], allItems[j]] = [allItems[j], allItems[i]];
    }
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
    setItems(allItems);
    setScore(0);
    setIsWon(false);
    setAttempts(0);
    setKeyboardSelectedItemId(null);
  }, [data]);
  const focusVennItem = (itemId) => {
      window.setTimeout(() => {
          const candidates = Array.from(vennDialogRef.current?.querySelectorAll('[data-venn-item-id]') || []);
          const itemControl = candidates.find(node => node.dataset.vennItemId === itemId);
          itemControl?.focus();
      }, 0);
  };
  const cancelKeyboardSelection = () => {
      const selectedId = keyboardSelectedItemId;
      setKeyboardSelectedItemId(null);
      setAnnouncement(t('concept_map.venn.selection_cancelled'));
      if (selectedId) focusVennItem(selectedId);
  };
  const toggleKeyboardSelection = (event, item) => {
      event.preventDefault();
      event.stopPropagation();
      if (keyboardSelectedItemId === item.id) {
          cancelKeyboardSelection();
      } else {
          sortHints.clear();
          setKeyboardSelectedItemId(item.id);
          setAnnouncement(t('concept_map.venn.item_selected', { item: getText(item) }));
          if (playSound) playSound('click');
      }
  };
  const handleKeyboardMove = (targetZone) => {
      if (!keyboardSelectedItemId) return;
      const selectedId = keyboardSelectedItemId;
      const itemIndex = items.findIndex(i => i.id === selectedId);
      if (itemIndex === -1) return;
      const item = items[itemIndex];
      const itemName = item ? getText(item) : "Item";
      sortHints.clear();
      if (targetZone === 'bank') {
           setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentZone: 'bank' } : i));
           setAnnouncement(t('concept_map.venn.move_neutral', { item: itemName }));
           if (playSound) playSound('click');
      } else {
           if (item.correctZone === targetZone) {
               setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentZone: targetZone } : i));
               const delta = scoreTrackerRef.current.correct(item.id);
       if (delta > 0) setScore(s => s + delta);
               if(playSound) playSound('correct');
               setAnnouncement(t('concept_map.venn.move_correct', { item: itemName, zone: getTitle(targetZone) }));
           } else {
               setAttempts(a => a + 1);
               setScore(s => Math.max(0, s + scoreTrackerRef.current.incorrect(item.id)));
               if(playSound) playSound('incorrect');
               const sortHint = sortHints.showMistake(item.id);
               setAnnouncement(`${t('concept_map.venn.move_incorrect', { item: itemName })} ${sortHint}`);
           }
      }
      setKeyboardSelectedItemId(null);
      focusVennItem(selectedId);
  };
  const handleDragStart = (e, item) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e, zone) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (activeDropZone !== zone) setActiveDropZone(zone);
  };
  const handleDragLeave = () => {
    setActiveDropZone(null);
  };
  const handleDrop = (e, targetZone) => {
      e.preventDefault();
      e.stopPropagation();
      setActiveDropZone(null);
      if (!draggedItem) return;
      sortHints.clear();
      if (draggedItem.correctZone === targetZone) {
          if (playSound) playSound('correct');
          setItems(prev => prev.map(i => i.id === draggedItem.id ? { ...i, currentZone: targetZone } : i));
          const delta = scoreTrackerRef.current.correct(draggedItem.id);
          if (delta > 0) setScore(s => s + delta);
          setAnnouncement(t('concept_map.venn.move_correct', { item: getText(draggedItem), zone: getTitle(targetZone) }));
      } else {
          if (playSound) playSound('incorrect');
          setAttempts(a => a + 1);
          setScore(s => Math.max(0, s + scoreTrackerRef.current.incorrect(draggedItem.id)));
          const sortHint = sortHints.showMistake(draggedItem.id);
          setAnnouncement(`${t('concept_map.venn.move_incorrect', { item: getText(draggedItem) })} ${sortHint}`);
      }
      setDraggedItem(null);
  };
  useEffect(() => {
      if (!isWon && items.length > 0 && items.every(i => i.currentZone !== 'bank')) {
          setIsWon(true);
          setAnnouncement(`${t('concept_map.venn.victory_title') || 'Perfect!'}. ${t('common.score') || 'Score'}: ${score}.`);
          if(onScoreUpdate) onScoreUpdate(score, "Venn Diagram Sort");
          if (playSound) playSound('correct');
          if (onGameComplete) {
            onGameComplete('vennDiagram', {
              score: score,
              itemsSorted: items.length,
              totalItems: data?.length || items.length,
              incorrectAttempts: attempts
            });
          }
      }
  }, [items, score, onScoreUpdate, playSound, isWon]);
  const resetVennGame = () => {
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
      const shuffled = items.map(item => ({ ...item, currentZone: 'bank' }));
      for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
      setItems(shuffled); setScore(0); setAttempts(0); setIsWon(false); setKeyboardSelectedItemId(null);
      setAnnouncement(t('concept_map.venn.restarted') || 'Venn sort restarted.');
      window.setTimeout(() => vennDialogRef.current?.focus(), 0);
  };
  const getText = (item) => {
      if (gameLang === 'english' && item.translation) return item.translation;
      return item.text;
  };
  // Returns the BCP-47 lang code for the *currently-displayed* text from getText().
  // Used to satisfy WCAG 3.1.2 Language of Parts when rendering target-language
  // vocabulary alongside the English UI.
  const getTextLang = (item) => {
      const isEnglish = (gameLang === 'english' && item.translation);
      if (isEnglish) return 'en';
      try { return (window.AlloFlowLang && window.AlloFlowLang.bcp47(primaryLanguage)) || 'en'; }
      catch (_) { return 'en'; }
  };
  const bothLabel = BOTH_TRANSLATIONS[primaryLanguage] || BOTH_TRANSLATIONS.English;
  const getTitle = (key) => {
      if (key === 'shared') return titles.shared ? (typeof titles.shared === 'string' ? titles.shared : titles.shared.text || bothLabel) : bothLabel;
      const t = titles[key];
      if (!t) return "";
      if (typeof t === 'string') return t;
      if (gameLang === 'english' && t.trans) return t.trans;
      return t.text || "";
  };
  const getTitleLang = (key) => {
      const value = titles[key];
      const showsEnglishTranslation = gameLang === 'english' && value && typeof value === 'object' && value.trans;
      if (showsEnglishTranslation) return 'en';
      try {
          return (window.AlloFlowLang && window.AlloFlowLang.bcp47(primaryLanguage)) || 'en';
      } catch (_) {
          return 'en';
      }
  };
  const hasTranslations = items.some(i => i.translation);
  const vennSetA = useMemo(() => items.filter(i => i.currentZone === 'setA'), [items]);
  const vennSetB = useMemo(() => items.filter(i => i.currentZone === 'setB'), [items]);
  const vennShared = useMemo(() => items.filter(i => i.currentZone === 'shared'), [items]);
  const vennBank = useMemo(() => items.filter(i => i.currentZone === 'bank'), [items]);
  return (
      <div ref={vennDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="venn-game-title" data-organizer-game="venn" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col${reducedMotion ? '' : ' animate-in motion-reduce:animate-none zoom-in-95'}`} data-help-key="venn_game_container">
          <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
          <div data-game-header="true" className="bg-indigo-600 p-3 sm:p-4 text-white flex flex-wrap justify-between items-center gap-3 shadow-md z-30">
              <h3 id="venn-game-title" className="font-bold text-xl flex items-center gap-2" data-help-key="venn_header">
                  <Layout size={24} aria-hidden="true"/> {t('common.venn_sort_title')}
              </h3>
              <div className="flex flex-wrap items-center justify-end gap-2">
                  {!isWon && !keyboardSelectedItemId && <DiagramSortTipButton hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle())} t={t} tipId="venn-sort-tip-panel" />}
                  {hasTranslations && (
                      <select aria-label={t('common.selection')}
                          value={gameLang}
                          onChange={(e) => setGameLang(e.target.value)}
                          className="min-h-11 text-xs font-bold text-indigo-700 bg-white border border-indigo-200 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-600 cursor-pointer shadow-sm"
                      >
                          <option value="primary">{primaryLanguage}</option>
                          <option value="english">{t('languages.english')}</option>
                      </select>
                  )}
                  <div data-org-score="true" className="min-h-11 flex items-center bg-indigo-800 px-4 py-1 rounded-full font-bold text-yellow-200 border border-indigo-500">
                      {t('common.score')}: {score}
                  </div>
                  <GameThemeToggle />
                  <button
                      onClick={onClose}
                      ref={vennCloseRef}
                       type="button"
                       data-help-key="venn_back_btn"
                      className="min-h-11 flex items-center gap-1 text-xs font-bold bg-indigo-700 hover:bg-indigo-500 px-3 py-1.5 rounded-full transition-colors border border-indigo-400 focus:ring-2 focus:ring-white"
                  >
                      <ArrowDown className="rotate-90" size={14} aria-hidden="true"/> {typeof window !== 'undefined' && window.__alloLearnerRoleActive ? t('organizer_reflection.back_diagram') : t('concept_map.venn.back_to_editor')}
                  </button>
              </div>
          </div>
      {!isWon && !keyboardSelectedItemId && <DiagramSortTipBanner hints={sortHints} tipId="venn-sort-tip-panel" />}
          <div data-org-canvas="true" className="flex-grow relative bg-slate-100 overflow-auto flex flex-col items-center justify-start md:justify-center">
              <div data-org-dots="true" className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none"></div>
              {isWon && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" role="presentation">
                    <div ref={vennVictoryRef} role="dialog" aria-modal="true" aria-labelledby="venn-victory-title" aria-describedby="venn-victory-description" data-org-subdialog="true"
                      onKeyDown={event => {
                        event.stopPropagation();
                        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                        if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
                        if (event.key !== 'Tab') return;
                        const focusable = getGameDialogFocusable(event.currentTarget);
                        if (!focusable.length) { event.preventDefault(); return; }
                        const first = focusable[0], last = focusable[focusable.length - 1];
                        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
                      }} className={`relative z-10 bg-white p-8 rounded-3xl text-center shadow-2xl ${!reducedMotion ? 'animate-in motion-reduce:animate-none zoom-in-95 duration-300' : ''}`}>
                        <h2 id="venn-victory-title" className="text-4xl font-black text-indigo-600 mb-2">{t('concept_map.venn.victory_title')}</h2>
                        <p id="venn-victory-description" className="text-slate-600">{t('concept_map.venn.victory_desc')}</p>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                          <button ref={vennPlayAgainRef} type="button" data-org-primary-btn="true" onClick={resetVennGame} className="min-h-11 rounded-lg bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">{t('games.bucket_sort.play_again') || 'Play again'}</button>
                          <button type="button" onClick={onClose} className="min-h-11 rounded-lg bg-slate-200 px-4 py-2 font-bold text-slate-800 hover:bg-slate-300 focus:ring-2 focus:ring-indigo-500">{t('common.close') || 'Close'}</button>
                        </div>
                    </div>
                    {!reducedMotion && <ConfettiExplosion />}
                </div>
              )}
              {keyboardSelectedItemId && (
                <div
                    role="presentation"
                    className="absolute inset-0 z-50 bg-black/10 backdrop-blur-[2px] flex items-center justify-center p-4"
                    onClick={cancelKeyboardSelection}
                >
                    <div
                        ref={moveMenuRef}
                        data-org-subdialog="true"
                        style={{ maxHeight: 'calc(100dvh - 2rem)', overflowY: 'auto' }}
                        className={`bg-white p-6 rounded-2xl shadow-2xl border-2 border-indigo-500 flex flex-col gap-3 max-w-md w-full${reducedMotion ? '' : ' animate-in motion-reduce:animate-none zoom-in duration-200'}`}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="venn-move-menu-title"
                        onClick={e => e.stopPropagation()}
                        onKeyDown={event => {
                            event.stopPropagation();
                            if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                            if (event.key === 'Escape') {
                                event.preventDefault();
                                cancelKeyboardSelection();
                                return;
                            }
                            if (event.key !== 'Tab') return;
                            const focusable = getGameDialogFocusable(event.currentTarget);
                            if (!focusable.length) { event.preventDefault(); return; }
                            const first = focusable[0], last = focusable[focusable.length - 1];
                            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
                        }}
                    >
                        <h4 id="venn-move-menu-title" className="text-sm font-bold text-slate-700 text-center mb-2">{t('concept_map.venn.move_menu_title')}</h4>
                        <DiagramSortTip hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle(keyboardSelectedItemId))} t={t} />
                        <div className="grid grid-cols-2 gap-3">
                            <button type="button" data-org-dest-btn="true" data-help-key="venn_move_a" onClick={() => handleKeyboardMove('setA')} className="min-h-11 px-4 py-3 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl font-bold text-xs transition-colors border border-rose-300 focus:ring-2 focus:ring-rose-500 focus:ring-offset-2">
                                <span lang={getTitleLang('setA')}>{getTitle('setA')}</span>
                            </button>
                            <button type="button" data-org-dest-btn="true" data-help-key="venn_move_b" onClick={() => handleKeyboardMove('setB')} className="min-h-11 px-4 py-3 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-xl font-bold text-xs transition-colors border border-blue-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                                <span lang={getTitleLang('setB')}>{getTitle('setB')}</span>
                            </button>
                            <button type="button" data-org-dest-btn="true" data-help-key="venn_move_shared" onClick={() => handleKeyboardMove('shared')} className="col-span-2 min-h-11 px-4 py-3 bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-xl font-bold text-xs transition-colors border border-purple-300 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2">
                                <span lang={getTitleLang('shared')}>{getTitle('shared') || t('concept_map.venn.shared_fallback')}</span>
                            </button>
                            <button type="button" data-org-dest-btn="true" data-help-key="venn_move_bank" onClick={() => handleKeyboardMove('bank')} className="col-span-2 min-h-11 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs transition-colors border border-slate-400 mt-2 focus:ring-2 focus:ring-slate-500 focus:ring-offset-2">
                                {t('concept_map.venn.return_bank')}
                            </button>
                        </div>
                        <button type="button" data-org-inline-btn="true" data-help-key="venn_move_cancel" onClick={cancelKeyboardSelection} className="min-h-11 mt-2 text-xs text-slate-700 hover:text-slate-900 underline text-center focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 rounded">{t('concept_map.venn.cancel_selection')}</button>
                    </div>
                </div>
              )}
              <div data-venn-labels="true" className="w-full max-w-[800px] flex justify-between px-4 md:px-12 mb-2 z-20 pointer-events-none">
                  <div lang={getTitleLang('setA')} data-org-zone-header="true" className="bg-rose-100/95 backdrop-blur-sm border-2 border-rose-300 text-rose-800 font-black uppercase tracking-widest px-6 py-2 rounded-2xl shadow-sm max-w-[300px] text-center pointer-events-auto transform -rotate-2">
                      {getTitle('setA')}
                  </div>
                  <div lang={getTitleLang('setB')} data-org-zone-header="true" className="bg-blue-100/95 backdrop-blur-sm border-2 border-blue-300 text-blue-800 font-black uppercase tracking-widest px-6 py-2 rounded-2xl shadow-sm max-w-[300px] text-center pointer-events-auto transform rotate-2">
                      {getTitle('setB')}
                  </div>
              </div>
              <div data-venn-board="true" className="relative w-full max-w-[800px] h-[300px] md:h-[500px] flex items-center justify-center select-none">
                  <div
                      onDrop={(e) => handleDrop(e, 'setA')}
                      onDragOver={(e) => handleDragOver(e, 'setA')}
                      onDragLeave={handleDragLeave}
                      data-org-zone="venn"
                      data-org-zone-active={activeDropZone === 'setA' ? 'true' : 'false'}
                      className={`absolute left-0 max-w-[500px] w-full aspect-square max-h-[500px] rounded-full border-4 flex flex-col items-start justify-center ps-24 ${reducedMotion ? '' : 'transition-all duration-300'}
                        ${activeDropZone === 'setA' ? `bg-rose-200/60 border-rose-500 ${reducedMotion ? '' : 'scale-[1.02]'} z-10 shadow-[0_0_30px_rgba(244,63,94,0.3)]` : 'bg-gradient-to-br from-rose-100/50 to-rose-200/30 border-rose-300'}
                      `}
                      data-help-key="venn_drop_zone_a"
                  >
                      <div className="flex flex-wrap gap-2 w-64 content-center justify-center pe-12 h-64 overflow-y-auto custom-scrollbar">
                          <h4 lang={getTitleLang('setA')} data-org-zone-header="true" className="hidden text-rose-800">{getTitle('setA')}</h4>
                          {vennSetA.map(item => (
                              <button
                                key={item.id}
                                type="button"
                                data-venn-item-id={item.id}
                                data-org-card="true"
                                data-org-state={keyboardSelectedItemId === item.id ? 'selected' : 'idle'}
                                aria-label={t('concept_map.venn.item_aria', { item: getText(item), zone: getTitle('setA') })}
                                aria-pressed={keyboardSelectedItemId === item.id}
                                onClick={(event) => toggleKeyboardSelection(event, item)}
                                data-help-key="venn_sorted_item" className={`min-h-11 bg-white text-rose-800 px-3 py-1.5 rounded-lg shadow-sm text-xs font-bold border border-rose-300 border-b-2 cursor-pointer hover:bg-rose-50 focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in'} ${keyboardSelectedItemId === item.id ? `ring-4 ring-yellow-400 z-50 ${reducedMotion ? '' : 'scale-110'}` : ''}`}
                              >
                                <span lang={getTextLang(item)}>{getText(item)}</span>
                              </button>
                          ))}
                      </div>
                  </div>
                  <div
                      onDrop={(e) => handleDrop(e, 'setB')}
                      onDragOver={(e) => handleDragOver(e, 'setB')}
                      onDragLeave={handleDragLeave}
                      data-org-zone="venn"
                      data-org-zone-active={activeDropZone === 'setB' ? 'true' : 'false'}
                      className={`absolute right-0 max-w-[500px] w-full aspect-square max-h-[500px] rounded-full border-4 flex flex-col items-end justify-center pe-24 ${reducedMotion ? '' : 'transition-all duration-300'}
                        ${activeDropZone === 'setB' ? `bg-blue-200/60 border-blue-500 ${reducedMotion ? '' : 'scale-[1.02]'} z-10 shadow-[0_0_30px_rgba(59,130,246,0.3)]` : 'bg-gradient-to-bl from-blue-100/50 to-blue-200/30 border-blue-300'}
                      `}
                      data-help-key="venn_drop_zone_b"
                  >
                      <div className="flex flex-wrap gap-2 w-64 content-center justify-center ps-12 h-64 overflow-y-auto custom-scrollbar">
                          <h4 lang={getTitleLang('setB')} data-org-zone-header="true" className="hidden text-blue-800">{getTitle('setB')}</h4>
                          {vennSetB.map(item => (
                              <button
                                key={item.id}
                                type="button"
                                data-venn-item-id={item.id}
                                data-org-card="true"
                                data-org-state={keyboardSelectedItemId === item.id ? 'selected' : 'idle'}
                                aria-label={t('concept_map.venn.item_aria', { item: getText(item), zone: getTitle('setB') })}
                                aria-pressed={keyboardSelectedItemId === item.id}
                                onClick={(event) => toggleKeyboardSelection(event, item)}
                                data-help-key="venn_sorted_item" className={`min-h-11 bg-white text-blue-800 px-3 py-1.5 rounded-lg shadow-sm text-xs font-bold border border-blue-300 border-b-2 cursor-pointer hover:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in'} ${keyboardSelectedItemId === item.id ? `ring-4 ring-yellow-400 z-50 ${reducedMotion ? '' : 'scale-110'}` : ''}`}
                              >
                                <span lang={getTextLang(item)}>{getText(item)}</span>
                              </button>
                          ))}
                      </div>
                  </div>
                  <div
                      onDrop={(e) => handleDrop(e, 'shared')}
                      onDragOver={(e) => handleDragOver(e, 'shared')}
                      onDragLeave={handleDragLeave}
                      data-org-zone="venn-shared"
                      data-org-zone-active={activeDropZone === 'shared' ? 'true' : 'false'}
                      className={`absolute w-[180px] h-[340px] z-20 flex flex-col items-center justify-center rounded-[50%] ${reducedMotion ? '' : 'transition-all duration-300'}
                        ${activeDropZone === 'shared' ? `bg-purple-200/40 border-2 border-purple-500 ${reducedMotion ? '' : 'scale-105'} shadow-[0_0_40px_rgba(168,85,247,0.4)]` : 'hover:bg-purple-100/20'}
                      `}
                      data-help-key="venn_drop_zone_shared"
                  >
                      <h4 lang={getTitleLang('shared')} data-org-zone-header="true" className="font-black text-purple-800 uppercase tracking-widest bg-white/95 px-3 py-1 rounded-full mb-2 shadow-sm text-xs border border-purple-300">{getTitle('shared') || t('concept_map.venn.shared_label')}</h4>
                      <div className="flex flex-wrap gap-1.5 justify-center w-full overflow-y-auto max-h-[80%] p-2 custom-scrollbar">
                          {vennShared.map(item => (
                              <button
                                key={item.id}
                                type="button"
                                data-venn-item-id={item.id}
                                data-org-card="true"
                                data-org-state={keyboardSelectedItemId === item.id ? 'selected' : 'idle'}
                                aria-label={t('concept_map.venn.item_aria', { item: getText(item), zone: t('concept_map.venn.shared_label') })}
                                aria-pressed={keyboardSelectedItemId === item.id}
                                onClick={(event) => toggleKeyboardSelection(event, item)}
                                data-help-key="venn_sorted_item" className={`min-h-11 bg-white text-purple-800 px-2 py-1 rounded shadow-sm text-xs font-bold border border-purple-300 border-b-2 cursor-pointer hover:bg-purple-50 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in'} ${keyboardSelectedItemId === item.id ? `ring-4 ring-yellow-400 z-50 ${reducedMotion ? '' : 'scale-110'}` : ''}`}
                              >
                                <span lang={getTextLang(item)}>{getText(item)}</span>
                              </button>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
          <div data-org-bank="true" className="h-44 bg-slate-50 border-t border-slate-200 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-40" data-help-key="venn_item_bank">
              <div className="text-xs font-bold text-slate-700 mb-2 text-center">{t('concept_map.overlay.venn_instructions_tap')}</div>
              <div className="flex flex-wrap gap-3 justify-center overflow-y-auto h-full pb-8">
                  {vennBank.map(item => (
                      <div
                          key={item.id}
                          data-org-card="true"
                          data-org-state={keyboardSelectedItemId === item.id ? 'selected' : 'idle'}
                          className={`min-h-11 bg-white rounded-xl shadow-sm border border-slate-300 border-b-4 hover:border-indigo-400 hover:bg-indigo-50 text-slate-800 font-bold text-sm flex items-center justify-center gap-1.5 text-center ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in duration-300'} ${keyboardSelectedItemId === item.id ? `ring-4 ring-yellow-400 border-yellow-500 z-50 ${reducedMotion ? '' : 'scale-110'}` : ''} ${draggedItem && draggedItem.id === item.id ? `opacity-30 ${reducedMotion ? '' : 'scale-95'}` : ''}`}
                      >
                          <button
                              type="button"
                              data-org-card-btn="true"
                              draggable
                              onDragStart={(event) => handleDragStart(event, item)}
                              onDragEnd={() => setDraggedItem(null)}
                              data-venn-item-id={item.id}
                              aria-label={t('concept_map.venn.item_aria', { item: getText(item), zone: t('concept_sort.unsorted_aria') })}
                              aria-pressed={keyboardSelectedItemId === item.id}
                              onClick={(event) => toggleKeyboardSelection(event, item)}
                              data-help-key="venn_bank_item"
                              className={`min-h-11 flex-1 px-4 py-2 rounded-xl cursor-grab active:cursor-grabbing focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${reducedMotion ? '' : 'active:translate-y-1 transition-transform'}`}
                          >
                              <span lang={getTextLang(item)}>{getText(item)}</span>
                          </button>
                          <SpeakButton text={getText(item)} size={11} />
                      </div>
                  ))}
                  {vennBank.length === 0 && !isWon && (
                      <div className="text-slate-700 italic font-bold text-sm mt-4 text-center w-full">
                          {t('concept_map.venn.bank_empty')}
                      </div>
                  )}
              </div>
          </div>
      </div>
  );
});
const CauseEffectSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const { t } = useContext(LanguageContext);
  const sortHints = useDiagramSortHints(t, 'causeEffect');
  const reducedMotion = useReducedMotion();
  const scoreTrackerRef = useRef(null);
  if (!scoreTrackerRef.current) scoreTrackerRef.current = makeSortScoreTracker();
  const [items, setItems] = useState([]);
  const [score, setScore] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [activeDropZone, setActiveDropZone] = useState(null);
  const [keyboardSelectedItemId, setKeyboardSelectedItemId] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const moveMenuRef = useRef(null);
  const gameContainerRef = useRef(null);
  const playAgainRef = useRef(null);
  const causeEffectCloseRef = useRef(null);
  const causeEffectWinRef = useRef(null);
  useGameDialogFocus(gameContainerRef, causeEffectCloseRef, onClose);
  // When the game is won, focus moves to Play Again so keyboard users can act immediately.
  useEffect(() => {
    if (isWon && playAgainRef.current) playAgainRef.current.focus();
  }, [isWon]);
  const confirmResetTimerRef = useRef(null);
  useEffect(() => () => {
      if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
  }, []);
  useEffect(() => {
      if (keyboardSelectedItemId && moveMenuRef.current) {
          const firstBtn = moveMenuRef.current.querySelector('button');
          if (firstBtn) firstBtn.focus();
      }
  }, [keyboardSelectedItemId]);
  // Serialize data to detect actual content changes, not just reference changes
  const dataFingerprint = useMemo(() => {
    if (!data || !data.causes || !data.effects) return '';
    return JSON.stringify([data.causes, data.effects]);
  }, [data]);

  useEffect(() => {
    if (!dataFingerprint || !data) return;
    const allItems = [
        ...(Array.isArray(data.causes) ? data.causes : []).filter(t => t != null).map((text, i) => ({
            id: `ce-c-${i}-${Math.random().toString(36).substr(2,6)}`,
            text: typeof text === 'object' ? String(text.text || text.label || text.title || '') : String(text),
            correctZone: 'causes',
            currentZone: 'bank',
        })),
        ...(Array.isArray(data.effects) ? data.effects : []).filter(t => t != null).map((text, i) => ({
            id: `ce-e-${i}-${Math.random().toString(36).substr(2,6)}`,
            text: typeof text === 'object' ? String(text.text || text.label || text.title || '') : String(text),
            correctZone: 'effects',
            currentZone: 'bank',
        }))
    ].filter(entry => entry.text.trim());
    for (let i = allItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allItems[i], allItems[j]] = [allItems[j], allItems[i]];
    }
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
    setItems(allItems);
    setScore(0);
    setIsWon(false);
    setAttempts(0);
    setKeyboardSelectedItemId(null);
  }, [dataFingerprint]);
  const focusCauseEffectItem = (itemId) => {
      window.setTimeout(() => {
          const candidates = Array.from(gameContainerRef.current?.querySelectorAll('[data-cause-effect-item-id]') || []);
          const itemControl = candidates.find(node => node.dataset.causeEffectItemId === itemId);
          itemControl?.focus();
      }, 0);
  };
  const cancelCauseEffectSelection = () => {
      const selectedId = keyboardSelectedItemId;
      setKeyboardSelectedItemId(null);
      setAnnouncement(t('concept_map.venn.selection_cancelled') || 'Selection cancelled.');
      if (selectedId) focusCauseEffectItem(selectedId);
  };
  const toggleCauseEffectSelection = (event, item) => {
      event.preventDefault();
      event.stopPropagation();
      if (keyboardSelectedItemId === item.id) {
          cancelCauseEffectSelection();
      } else {
          sortHints.clear();
          setKeyboardSelectedItemId(item.id);
          setAnnouncement(`Selected: ${item.text}. Choose Causes or Effects to sort.`);
          if (playSound) playSound('click');
      }
  };

  const handleKeyboardMove = (targetZone) => {
      if (!keyboardSelectedItemId) return;
      const selectedId = keyboardSelectedItemId;
      const item = items.find(i => i.id === selectedId);
      if (!item) return;
      sortHints.clear();
      if (targetZone === 'bank') {
           setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentZone: 'bank' } : i));
           setAnnouncement(`Moved "${item.text}" back to the bank.`);
           if (playSound) playSound('click');
      } else {
           if (item.correctZone === targetZone) {
               setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentZone: targetZone } : i));
               const delta = scoreTrackerRef.current.correct(item.id);
       if (delta > 0) setScore(s => s + delta);
               if(playSound) playSound('correct');
               setAnnouncement(`Correct! "${item.text}" is a ${targetZone === 'causes' ? 'Cause' : 'Effect'}.`);
           } else {
               setAttempts(a => a + 1);
               setScore(s => Math.max(0, s + scoreTrackerRef.current.incorrect(item.id)));
               if(playSound) playSound('incorrect');
               const sortHint = sortHints.showMistake(item.id);
               setAnnouncement(`Incorrect. "${item.text}" does not belong in ${targetZone === 'causes' ? 'Causes' : 'Effects'}. ${sortHint}`);
           }
      }
      setKeyboardSelectedItemId(null);
      focusCauseEffectItem(selectedId);
  };
  const handleDragStart = (e, item) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e, zone) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (activeDropZone !== zone) setActiveDropZone(zone);
  };
  const handleDragLeave = () => {
    setActiveDropZone(null);
  };
  const handleDrop = (e, targetZone) => {
      e.preventDefault();
      e.stopPropagation();
      setActiveDropZone(null);
      if (!draggedItem) return;
      sortHints.clear();
      if (draggedItem.correctZone === targetZone) {
          if (playSound) playSound('correct');
          setItems(prev => prev.map(i => i.id === draggedItem.id ? { ...i, currentZone: targetZone } : i));
          const delta = scoreTrackerRef.current.correct(draggedItem.id);
          if (delta > 0) setScore(s => s + delta);
          setAnnouncement(`Correct! "${draggedItem.text}" is a ${targetZone === 'causes' ? 'Cause' : 'Effect'}.`);
      } else {
          if (playSound) playSound('incorrect');
          setAttempts(a => a + 1);
          setScore(s => Math.max(0, s + scoreTrackerRef.current.incorrect(draggedItem.id)));
          const sortHint = sortHints.showMistake(draggedItem.id);
          setAnnouncement(`Incorrect. "${draggedItem.text}" does not belong in ${targetZone === 'causes' ? 'Causes' : 'Effects'}. ${sortHint}`);
      }
      setDraggedItem(null);
  };
  useEffect(() => {
      if (!isWon && items.length > 0 && items.every(i => i.currentZone !== 'bank')) {
          setIsWon(true);
          setAnnouncement(`${t('concept_map.venn.victory_title') || 'Perfect!'}. ${t('common.score') || 'Score'}: ${score}.`);
          if(onScoreUpdate) onScoreUpdate(score, "Cause & Effect Sort");
          if (playSound) playSound('correct');
          if (onGameComplete) {
            onGameComplete('causeEffectSort', {
              score: score,
              itemsSorted: items.length,
              totalItems: items.length,
              incorrectAttempts: attempts
            });
          }
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, isWon]);
  const reset = () => {
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
      if (confirmResetTimerRef.current) {
          clearTimeout(confirmResetTimerRef.current);
          confirmResetTimerRef.current = null;
      }
      const shuffled = [...items].map(i => ({ ...i, currentZone: 'bank' }));
      for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      setItems(shuffled);
      setScore(0);
      setIsWon(false);
      setAttempts(0);
      setKeyboardSelectedItemId(null);
      setConfirmingReset(false);
      setAnnouncement(t('games.bucket_sort.reset_announcement') || 'Board reset. All items returned to the bank.');
      window.setTimeout(() => gameContainerRef.current?.focus(), 0);
  };
  const handleResetClick = () => {
      if (confirmingReset) {
          if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
          setConfirmingReset(false);
          reset();
          return;
      }
      setConfirmingReset(true);
      setAnnouncement(t('games.ce_sort.reset_confirm_aria') || 'Press Reset again to confirm clearing the board, or wait to cancel.');
      if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
      confirmResetTimerRef.current = setTimeout(() => {
          setConfirmingReset(false);
          setAnnouncement(t('games.bucket_sort.reset_cancelled') || 'Reset cancelled.');
      }, 3000);
  };
  const causesItems = useMemo(() => items.filter(i => i.currentZone === 'causes'), [items]);
  const effectsItems = useMemo(() => items.filter(i => i.currentZone === 'effects'), [items]);
  const bankItems = useMemo(() => items.filter(i => i.currentZone === 'bank'), [items]);
  const renderCauseEffectItem = (item, zone) => {
      const isBank = zone === 'bank';
      const toneClass = zone === 'causes' ? 'text-orange-800 border-orange-400' : zone === 'effects' ? 'text-teal-800 border-teal-400' : 'text-slate-700 border-slate-300';
      const zoneLabel = zone === 'causes' ? (t('games.ce_sort.causes_label') || 'Causes') : zone === 'effects' ? (t('games.ce_sort.effects_label') || 'Effects') : (t('concept_sort.unsorted_aria') || 'Unsorted');
      return (
          <div
              key={item.id}
              data-org-card="true"
              data-org-state={keyboardSelectedItemId === item.id ? 'selected' : 'idle'}
              className={`min-h-11 bg-white rounded-xl shadow-sm border-2 ${toneClass} flex items-center justify-center gap-1.5 text-center ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in duration-300'} ${keyboardSelectedItemId === item.id ? `ring-4 ring-yellow-400 z-50 ${reducedMotion ? '' : 'scale-110'}` : ''} ${draggedItem && draggedItem.id === item.id ? `opacity-30 ${reducedMotion ? '' : 'scale-95'}` : ''}`}
          >
              <button
                  type="button"
                  data-org-card-btn="true"
                  draggable={isBank}
                  onDragStart={isBank ? (event) => handleDragStart(event, item) : undefined}
                  onDragEnd={isBank ? () => setDraggedItem(null) : undefined}
                  data-cause-effect-item-id={item.id}
                  aria-label={`${item.text}, ${zoneLabel}. ${t('concept_map.venn.item_selected_instruction') || 'Activate to choose a destination.'}`}
                  aria-pressed={keyboardSelectedItemId === item.id}
                  onClick={(event) => toggleCauseEffectSelection(event, item)}
                  className={`min-h-11 flex-1 px-3 py-2 rounded-lg font-bold text-sm focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${isBank ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} ${reducedMotion ? '' : 'transition-transform active:translate-y-0.5'}`}
              >
                  {item.text}
              </button>
              <SpeakButton text={item.text} size={11} />
          </div>
      );
  };
  return (
      <div ref={gameContainerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="cause-effect-game-title" data-organizer-game="cause-effect" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col overflow-x-hidden${reducedMotion ? '' : ' animate-in motion-reduce:animate-none zoom-in-95'}`}>
          <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
          <div data-game-header="true" className="bg-gradient-to-r from-orange-700 to-teal-700 p-3 sm:p-4 text-white flex flex-wrap justify-between items-center gap-3 shadow-md z-30">
              <div>
                  <h3 id="cause-effect-game-title" className="font-bold text-xl flex items-center gap-2">
                      <ArrowRight size={24} aria-hidden="true"/> {t('games.ce_sort.title') || 'Cause & Effect Sort'}
                  </h3>
                  {topicTitle && <p className="text-xs text-white/95 mt-0.5">{topicTitle}</p>}
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                  {!isWon && !keyboardSelectedItemId && <DiagramSortTipButton hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle())} t={t} tipId="ce-sort-tip-panel" />}
                  <div data-org-score="true" className="min-h-11 flex items-center bg-slate-950/35 px-4 py-1 rounded-full font-bold text-yellow-100 border border-white/40">
                      {t('common.score') || 'Score'}: {score}
                  </div>
                  <GameThemeToggle />
                  <button
                      ref={causeEffectCloseRef}
                       type="button"
                      onClick={onClose}
                      className="min-h-11 flex items-center gap-1 text-xs font-bold bg-slate-950/30 hover:bg-slate-950/45 px-3 py-1.5 rounded-full transition-colors border border-white/40 focus:ring-2 focus:ring-white"
                  >
                      <ArrowDown className="rotate-90" size={14} aria-hidden="true"/> {t('concept_map.venn.back_to_editor') || 'Back'}
                  </button>
              </div>
          </div>
      {!isWon && !keyboardSelectedItemId && <DiagramSortTipBanner hints={sortHints} tipId="ce-sort-tip-panel" />}
          <div data-org-canvas="true" className="flex-grow relative overflow-auto flex flex-col lg:flex-row items-stretch">
              <div data-org-dots="true" className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none"></div>
              {isWon && (
                <div role="presentation" className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div ref={causeEffectWinRef} role="dialog" aria-modal="true" aria-labelledby="cause-effect-win-title" aria-describedby="cause-effect-win-description" data-org-subdialog="true"
                      onKeyDown={event => {
                        event.stopPropagation();
                        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                        if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
                        if (event.key !== 'Tab') return;
                        const focusable = getGameDialogFocusable(event.currentTarget);
                        if (!focusable.length) { event.preventDefault(); return; }
                        const first = focusable[0], last = focusable[focusable.length - 1];
                        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
                      }} className={`relative z-10 bg-white p-8 rounded-3xl text-center shadow-2xl ${!reducedMotion ? 'animate-in motion-reduce:animate-none zoom-in-95 duration-300' : ''}`}>
                        <h2 id="cause-effect-win-title" className="text-4xl font-black text-indigo-600 mb-2">{t('concept_map.venn.victory_title') || 'Perfect!'}</h2>
                        <p id="cause-effect-win-description" className="text-slate-600">{t('games.ce_sort.victory_desc') || 'You sorted all causes and effects correctly!'}</p>
                        <p className="text-2xl font-black text-amber-700 mt-2">{score} {_alloW2DT("games.ui.pts", "pts")}</p>
                        <div className="flex gap-3 mt-4 justify-center">
                            <button ref={playAgainRef} type="button" data-org-primary-btn="true" onClick={reset} className="min-h-11 px-6 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"><RefreshCw size={14} aria-hidden="true"/> {t('games.bucket_sort.play_again') || 'Play Again'}</button>
                            <button type="button" onClick={onClose} className="min-h-11 px-6 py-2 bg-slate-200 text-slate-800 rounded-full font-bold hover:bg-slate-300 transition-colors focus:ring-2 focus:ring-indigo-500">{t('common.close') || 'Close'}</button>
                        </div>
                    </div>
                    {!reducedMotion && <ConfettiExplosion />}
                </div>
              )}
              {keyboardSelectedItemId && (
                <div role="presentation" className="fixed inset-0 z-[260] flex items-center justify-center bg-black/10 backdrop-blur-[2px] p-4" onClick={cancelCauseEffectSelection}>
                    <div
                        ref={moveMenuRef}
                        data-org-subdialog="true"
                        style={{ maxHeight: 'calc(100dvh - 2rem)', overflowY: 'auto' }}
                        className={`bg-white p-4 rounded-2xl shadow-2xl border-2 border-indigo-500 flex flex-col gap-2 max-w-md w-full${reducedMotion ? '' : ' animate-in motion-reduce:animate-none zoom-in duration-200'}`}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cause-effect-move-menu-title"
                        onClick={event => event.stopPropagation()}
                        onKeyDown={event => {
                            event.stopPropagation();
                            if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                            if (event.key === 'Escape') { event.preventDefault(); cancelCauseEffectSelection(); return; }
                            if (event.key !== 'Tab') return;
                            const focusable = getGameDialogFocusable(event.currentTarget);
                            if (!focusable.length) { event.preventDefault(); return; }
                            const first = focusable[0], last = focusable[focusable.length - 1];
                            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
                        }}
                    >
                        <h4 id="cause-effect-move-menu-title" className="text-xs font-bold text-slate-700 text-center mb-1">{t('concept_sort.tap_target') || 'Choose a destination:'}</h4>
                        <DiagramSortTip hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle(keyboardSelectedItemId))} t={t} />
                        <div className="grid grid-cols-2 gap-2">
                            <button type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove('causes')} className="min-h-11 px-4 py-3 bg-orange-100 hover:bg-orange-200 text-orange-800 rounded-xl font-bold text-xs transition-colors border border-orange-300 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2">
                                🔶 {t('games.ce_sort.causes_label') || 'Causes'}
                            </button>
                            <button type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove('effects')} className="min-h-11 px-4 py-3 bg-teal-100 hover:bg-teal-200 text-teal-800 rounded-xl font-bold text-xs transition-colors border border-teal-300 focus:ring-2 focus:ring-teal-500 focus:ring-offset-2">
                                🟦 {t('games.ce_sort.effects_label') || 'Effects'}
                            </button>
                            <button type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove('bank')} className="col-span-2 min-h-11 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs transition-colors border border-slate-400 focus:ring-2 focus:ring-slate-500 focus:ring-offset-2">
                                {t('concept_map.venn.return_bank') || 'Return to bank'}
                            </button>
                        </div>
                        <button type="button" data-org-inline-btn="true" onClick={cancelCauseEffectSelection} className="min-h-11 mt-1 text-xs text-slate-700 hover:text-slate-900 underline text-center focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 rounded">{t('concept_map.venn.cancel_selection') || 'Cancel'}</button>
                    </div>
                </div>
              )}
              {/* Causes drop zone */}
              <div
                  onDrop={(e) => handleDrop(e, 'causes')}
                  onDragOver={(e) => handleDragOver(e, 'causes')}
                  onDragLeave={handleDragLeave}
                  role="group"
                  aria-label={_alloW2DT("games.ui.causes_drop_zone", "Causes drop zone")}
                  data-org-zone="true"
                  data-org-zone-active={activeDropZone === 'causes' ? 'true' : 'false'}
                  className={`flex-1 flex flex-col items-center justify-start p-6 relative z-10 ${reducedMotion ? '' : 'transition-all duration-300'}
                    ${activeDropZone === 'causes' ? `bg-orange-200/60 ${reducedMotion ? '' : 'scale-[1.01]'} shadow-[inset_0_0_40px_rgba(251,146,60,0.3)]` : 'bg-gradient-to-b from-orange-50/80 to-orange-100/40'}

                  `}
              >
                  <div data-org-zone-header="true" className="bg-orange-200/80 backdrop-blur-sm border-2 border-orange-300 text-orange-900 font-black uppercase tracking-widest px-6 py-2 rounded-2xl shadow-sm text-center mb-4 transform -rotate-1">
                      🔶 {t('games.ce_sort.causes_label') || 'Causes'}
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center content-start flex-grow w-full max-w-sm overflow-y-auto custom-scrollbar p-2">
                      {causesItems.map(item => renderCauseEffectItem(item, 'causes'))}
                      {causesItems.length === 0 && (
                          <div className="text-orange-800 italic text-xs mt-8 text-center w-full">{t('concept_sort.drop_placeholder') || 'Drop causes here'}</div>
                      )}
                  </div>
              </div>
              {/* Center divider with arrow */}
              <div className="hidden lg:flex flex-col items-center justify-center w-16 z-20 relative">
                  <div data-org-track="true" className="w-0.5 h-full bg-slate-200"></div>
                  <div data-org-divider="true" className="absolute top-1/2 -translate-y-1/2 bg-white p-2 rounded-full border-2 border-slate-200 shadow-sm">
                      <ArrowRight size={20} className="text-slate-600" aria-hidden="true" />
                  </div>
              </div>
              {/* Effects drop zone */}
              <div
                  onDrop={(e) => handleDrop(e, 'effects')}
                  onDragOver={(e) => handleDragOver(e, 'effects')}
                  onDragLeave={handleDragLeave}
                  role="group"
                  aria-label={_alloW2DT("games.ui.effects_drop_zone", "Effects drop zone")}
                  data-org-zone="true"
                  data-org-zone-active={activeDropZone === 'effects' ? 'true' : 'false'}
                  className={`flex-1 flex flex-col items-center justify-start p-6 relative z-10 ${reducedMotion ? '' : 'transition-all duration-300'}
                    ${activeDropZone === 'effects' ? `bg-teal-200/60 ${reducedMotion ? '' : 'scale-[1.01]'} shadow-[inset_0_0_40px_rgba(45,212,191,0.3)]` : 'bg-gradient-to-b from-teal-50/80 to-teal-100/40'}

                  `}
              >
                  <div data-org-zone-header="true" className="bg-teal-200/80 backdrop-blur-sm border-2 border-teal-300 text-teal-900 font-black uppercase tracking-widest px-6 py-2 rounded-2xl shadow-sm text-center mb-4 transform rotate-1">
                      🟦 {t('games.ce_sort.effects_label') || 'Effects'}
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center content-start flex-grow w-full max-w-sm overflow-y-auto custom-scrollbar p-2">
                      {effectsItems.map(item => renderCauseEffectItem(item, 'effects'))}
                      {effectsItems.length === 0 && (
                          <div className="text-teal-800 italic text-xs mt-8 text-center w-full">{t('concept_sort.drop_placeholder') || 'Drop effects here'}</div>
                      )}
                  </div>
              </div>
          </div>
          {/* Item bank */}
          <div data-org-bank="true" className="h-44 bg-white border-t border-slate-200 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-40 overflow-x-hidden">
              <div className="max-w-6xl mx-auto w-full min-w-0">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                      <div className="flex items-center gap-3 flex-wrap min-w-0">
                          <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider break-words [overflow-wrap:anywhere]">{t('concept_sort.unsorted_cards') || 'Unsorted Items'} ({bankItems.length})</h4>
                          {attempts > 0 && (
                              <span data-org-status-pill="true" className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">
                                  {attempts} {_alloW2DT("games.ui.incorrect_attempt", "incorrect attempt")}{attempts !== 1 ? 's' : ''}
                              </span>
                          )}
                      </div>
                      <div className="flex gap-2 items-center">
                          <button
                               type="button"
                               onClick={handleResetClick}
                               data-org-danger-btn={confirmingReset ? 'true' : undefined}
                               className={`min-h-11 px-4 py-1.5 rounded-full text-xs font-bold border transition-colors focus:ring-2 focus:ring-rose-600 focus:ring-offset-2 ${confirmingReset ? `bg-rose-700 text-white border-rose-800 hover:bg-rose-800 ${!reducedMotion ? 'animate-pulse motion-reduce:animate-none' : ''}` : 'text-slate-700 hover:bg-slate-100 border-slate-400'}`}
                               aria-label={confirmingReset ? (t('games.ce_sort.reset_confirm') || 'Confirm reset — clears the whole board') : 'Reset board'}
                          >
                              {confirmingReset ? (t('games.ce_sort.reset_confirm_label') || 'Click again to confirm') : (t('concept_sort.reset_board') || 'Reset')}
                          </button>
                      </div>
                  </div>
                  <div className="flex flex-wrap gap-3 justify-center overflow-y-auto h-full pb-8 pt-2">
                      {bankItems.map(item => renderCauseEffectItem(item, 'bank'))}
                      {bankItems.length === 0 && !isWon && (
                          <div className="text-slate-700 italic font-bold text-sm mt-4 text-center w-full">
                              {t('concept_map.venn.bank_empty') || 'All items sorted!'}
                          </div>
                      )}
                  </div>
              </div>
          </div>
      </div>
  );
});

// ── TChartSortGame — drag items into Left or Right column ──
// Shape: data = { leftTitle, rightTitle, leftItems: [string], rightItems: [string] }
const TChartSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const { t } = useContext(LanguageContext);
  const sortHints = useDiagramSortHints(t, 'tchart');
  const scoreTrackerRef = useRef(null);
  if (!scoreTrackerRef.current) scoreTrackerRef.current = makeSortScoreTracker();
  const [items, setItems] = useState([]);
  const [score, setScore] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [activeDropZone, setActiveDropZone] = useState(null);
  const [keyboardSelectedItemId, setKeyboardSelectedItemId] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const moveMenuRef = useRef(null);
  const confirmResetTimerRef = useRef(null);
  const gameContainerRef = useRef(null);
  const playAgainRef = useRef(null);
  const tChartCloseRef = useRef(null);
  const tChartWinRef = useRef(null);
  const reducedMotion = useReducedMotion();
  useGameDialogFocus(gameContainerRef, tChartCloseRef, onClose);
  useEffect(() => { if (isWon && playAgainRef.current) playAgainRef.current.focus(); }, [isWon]);
  useEffect(() => () => {
    if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
  }, []);
  const leftTitle = data?.leftTitle || 'Left';
  const rightTitle = data?.rightTitle || 'Right';
  // Stable fingerprint to avoid re-init on parent re-renders.
  const dataFingerprint = useMemo(() => {
    if (!data) return '';
    return JSON.stringify([data.leftTitle, data.rightTitle, data.leftItems || [], data.rightItems || []]);
  }, [data]);
  useEffect(() => {
    if (!dataFingerprint || !data) return;
    const all = [
      ...(Array.isArray(data.leftItems) ? data.leftItems : []).filter(t => t != null).map((text, i) => ({
        id: `tc-l-${i}-${Math.random().toString(36).substr(2,6)}`,
        text: typeof text === 'object' ? String(text.text || text.label || text.title || '') : String(text),
        correctZone: 'left',
        currentZone: 'bank'
      })),
      ...(Array.isArray(data.rightItems) ? data.rightItems : []).filter(t => t != null).map((text, i) => ({
        id: `tc-r-${i}-${Math.random().toString(36).substr(2,6)}`,
        text: typeof text === 'object' ? String(text.text || text.label || text.title || '') : String(text),
        correctZone: 'right',
        currentZone: 'bank'
      }))
    ].filter(entry => entry.text.trim());
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
    setItems(all);
    setScore(0);
    setIsWon(false);
    setAttempts(0);
    setKeyboardSelectedItemId(null);
    setConfirmingReset(false);
    setAnnouncement(`T-Chart ready. ${all.length} items are in the unsorted bank.`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataFingerprint]);
  useEffect(() => {
    if (keyboardSelectedItemId && moveMenuRef.current) {
      const firstBtn = moveMenuRef.current.querySelector('button');
      if (firstBtn) firstBtn.focus();
    }
  }, [keyboardSelectedItemId]);
  const placeItem = (item, targetZone) => {
    sortHints.clear();
    if (targetZone === 'bank') {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentZone: 'bank' } : i));
      if (playSound) playSound('click');
      setAnnouncement(`Moved "${item.text}" back to the bank.`);
      return;
    }
    if (item.correctZone === targetZone) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentZone: targetZone } : i));
      const delta = scoreTrackerRef.current.correct(item.id);
       if (delta > 0) setScore(s => s + delta);
      if (playSound) playSound('correct');
      setAnnouncement(`Correct! "${item.text}" belongs in ${targetZone === 'left' ? leftTitle : rightTitle}.`);
    } else {
      setAttempts(a => a + 1);
      setScore(s => Math.max(0, s + scoreTrackerRef.current.incorrect(item.id)));
      if (playSound) playSound('incorrect');
      const sortHint = sortHints.showMistake(item.id);
      setAnnouncement(`Incorrect. "${item.text}" does not belong in ${targetZone === 'left' ? leftTitle : rightTitle}. ${sortHint}`);
    }
  };
  const focusTChartItem = (itemId) => {
    window.setTimeout(() => Array.from(gameContainerRef.current?.querySelectorAll('[data-tchart-item-id]') || []).find(el => el.getAttribute('data-tchart-item-id') === String(itemId))?.focus(), 0);
  };
  const cancelTChartSelection = () => {
    const itemId = keyboardSelectedItemId;
    setKeyboardSelectedItemId(null);
    setAnnouncement('Selection cancelled.');
    if (itemId) focusTChartItem(itemId);
  };
  const toggleTChartSelection = (event, item) => {
    event.stopPropagation();
    if (keyboardSelectedItemId === item.id) {
      cancelTChartSelection();
      return;
    }
    sortHints.clear();
    setKeyboardSelectedItemId(item.id);
    setAnnouncement(`Selected: ${item.text}. Choose ${leftTitle}, ${rightTitle}, or return it to the bank.`);
    if (playSound) playSound('click');
  };
  const handleKeyboardMove = (zone) => {
    if (!keyboardSelectedItemId) return;
    const item = items.find(i => i.id === keyboardSelectedItemId);
    if (!item) return;
    const itemId = item.id;
    placeItem(item, zone);
    setKeyboardSelectedItemId(null);
    focusTChartItem(itemId);
  };
  const handleDragStart = (e, item) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
  };
  const handleDragOver = (e, zone) => { e.preventDefault(); setActiveDropZone(zone); };
  const handleDragLeave = () => setActiveDropZone(null);
  const handleDrop = (e, zone) => {
    e.preventDefault();
    setActiveDropZone(null);
    if (!draggedItem) return;
    placeItem(draggedItem, zone);
    setDraggedItem(null);
  };
  useEffect(() => {
    if (!isWon && items.length > 0 && items.every(i => i.currentZone !== 'bank')) {
      const allCorrect = items.every(i => i.currentZone === i.correctZone);
      if (allCorrect) {
        setIsWon(true);
        if (onScoreUpdate) onScoreUpdate(score, 'T-Chart Sort');
        if (playSound) playSound('correct');
        setAnnouncement(`Complete! Every item is correctly sorted. Final score: ${score} points.`);
        if (onGameComplete) {
          onGameComplete('tchartSort', { score, itemsSorted: items.length, totalItems: items.length, incorrectAttempts: attempts });
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, isWon]);
  const reset = () => {
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
    if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
    const shuffled = [...items].map(i => ({ ...i, currentZone: 'bank' }));
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setItems(shuffled); setScore(0); setIsWon(false); setAttempts(0);
    setKeyboardSelectedItemId(null); setConfirmingReset(false);
    setAnnouncement('Board reset. All items returned to the unsorted bank.');
    window.setTimeout(() => gameContainerRef.current?.focus(), 0);
  };
  const handleResetClick = () => {
    if (confirmingReset) {
      if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
      setConfirmingReset(false);
      reset();
      return;
    }
    setConfirmingReset(true);
    setAnnouncement('Press Reset again to confirm clearing the board, or wait to cancel.');
    if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
    confirmResetTimerRef.current = setTimeout(() => {
      setConfirmingReset(false);
      setAnnouncement('Reset cancelled.');
    }, 3000);
  };
  const leftItems = useMemo(() => items.filter(i => i.currentZone === 'left'), [items]);
  const rightItems = useMemo(() => items.filter(i => i.currentZone === 'right'), [items]);
  const bankItems = useMemo(() => items.filter(i => i.currentZone === 'bank'), [items]);
  const renderTChartItem = (item, zone, title, colorClasses = null) => {
    const selected = keyboardSelectedItemId === item.id;
    const inBank = zone === 'bank';
    return (
      <div
        key={item.id}
        data-org-card="true"
        data-org-state={selected ? 'selected' : 'idle'}
        draggable={inBank}
        onDragStart={inBank ? (event) => handleDragStart(event, item) : undefined}
        className={`flex items-center gap-1.5 rounded-xl ${inBank ? 'bg-white shadow-sm border border-slate-300 border-b-4' : 'bg-white shadow-sm border border-slate-200'} ${selected ? 'ring-4 ring-yellow-400 border-yellow-500 z-30' : ''} ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in duration-300'}`}
      >
        <button
          type="button"
          data-org-card-btn="true"
          data-tchart-item-id={item.id}
          aria-label={_alloW2DT("games.ui.press_to", "{v1}, {v2}. Press to {v3}.", { v1: item.text, v2: inBank ? 'unsorted' : `sorted into ${title}`, v3: selected ? 'cancel selection' : 'select and move' })}
          aria-pressed={selected}
          onClick={(event) => toggleTChartSelection(event, item)}
          className={`min-h-11 flex-1 px-3 py-2 rounded-lg font-bold cursor-pointer text-center focus:ring-2 focus:ring-offset-2 ${inBank ? 'text-sm text-slate-800 hover:bg-indigo-50 hover:text-indigo-900 focus:ring-indigo-500' : `text-xs ${colorClasses.chip}`} ${selected && !reducedMotion ? 'scale-105' : ''}`}
        >
          {item.text}
        </button>
        <SpeakButton text={item.text} size={11} />
      </div>
    );
  };
  const renderColumn = (zone, title, items, colorClasses) => {
    const hasSelection = !!keyboardSelectedItemId;
    return (
    <div
      onDrop={(e) => handleDrop(e, zone)}
      onDragOver={(e) => handleDragOver(e, zone)}
      onDragLeave={handleDragLeave}
      data-org-zone="true"
      data-org-zone-active={activeDropZone === zone ? 'true' : 'false'}
      className={`flex-1 flex flex-col items-center justify-start p-6 relative z-10 ${reducedMotion ? '' : 'transition-all duration-300'} ${activeDropZone === zone ? colorClasses.active : colorClasses.idle}`}
    >
      <div data-org-zone-header="true" className={`backdrop-blur-sm border-2 font-black uppercase tracking-widest px-6 py-2 rounded-2xl shadow-sm text-center mb-4 ${colorClasses.header} ${hasSelection ? 'ring-4 ring-yellow-300 ring-offset-2' : ''}`}>
        {title}
      </div>
      <div className="flex flex-wrap gap-2 justify-center content-start flex-grow w-full max-w-sm overflow-y-auto custom-scrollbar p-2">
        {items.map(item => renderTChartItem(item, zone, title, colorClasses))}
        {items.length === 0 && (
          <div className="text-slate-700 italic text-xs mt-8 text-center w-full">{hasSelection ? (t('concept_sort.tap_to_place') || `Tap here to place in ${title}`) : (t('concept_sort.drop_placeholder') || 'Drop here')}</div>
        )}
      </div>
    </div>
  );
  };
  const leftColors = {
    active: `bg-cyan-200/60 shadow-[inset_0_0_40px_rgba(6,182,212,0.3)] ${reducedMotion ? '' : 'scale-[1.01]'}`,
    idle: 'bg-gradient-to-b from-cyan-50/80 to-cyan-100/40',
    header: 'bg-cyan-200/80 border-cyan-300 text-cyan-900 transform -rotate-1',
    chip: 'text-cyan-800 border-s-4 border-cyan-400 hover:bg-cyan-50 focus:ring-cyan-500'
  };
  const rightColors = {
    active: `bg-indigo-200/60 shadow-[inset_0_0_40px_rgba(99,102,241,0.3)] ${reducedMotion ? '' : 'scale-[1.01]'}`,
    idle: 'bg-gradient-to-b from-indigo-50/80 to-indigo-100/40',
    header: 'bg-indigo-200/80 border-indigo-300 text-indigo-900 transform rotate-1',
    chip: 'text-indigo-800 border-s-4 border-indigo-400 hover:bg-indigo-50 focus:ring-indigo-500'
  };
  return (
    <div ref={gameContainerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="tchart-game-title" data-organizer-game="tchart" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col overflow-x-hidden${reducedMotion ? '' : ' animate-in motion-reduce:animate-none zoom-in-95'}` }>
      <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
      <div data-game-header="true" className="bg-gradient-to-r from-cyan-700 to-indigo-700 p-4 text-white flex flex-wrap justify-between items-center gap-3 shadow-md z-30">
        <div>
          <h3 id="tchart-game-title" className="font-bold text-xl flex items-center gap-2">
            <ArrowRight size={24} aria-hidden="true"/> {t('games.tchart_sort.title') || 'T-Chart Sort'}
          </h3>
          {topicTitle && <p className="text-xs text-white/95 mt-0.5">{topicTitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!isWon && !keyboardSelectedItemId && <DiagramSortTipButton hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle())} t={t} tipId="tchart-sort-tip-panel" />}
          <div data-org-score="true" className="min-h-11 flex items-center bg-slate-950/35 px-4 py-1 rounded-full font-bold text-yellow-100 border border-white/40">
            {t('common.score') || 'Score'}: {score}
          </div>
          <GameThemeToggle />
          <button
            ref={tChartCloseRef}
             type="button"
            onClick={onClose}
            className="min-h-11 flex items-center gap-1 text-xs font-bold bg-slate-950/30 hover:bg-slate-950/45 px-3 py-1.5 rounded-full transition-colors border border-white/40 focus:ring-2 focus:ring-white"
          >
            <ArrowDown className="rotate-90" size={14} aria-hidden="true"/> {t('concept_map.venn.back_to_editor') || 'Back'}
          </button>
        </div>
      </div>
      {!isWon && !keyboardSelectedItemId && <DiagramSortTipBanner hints={sortHints} tipId="tchart-sort-tip-panel" />}
      <div data-org-canvas="true" className="flex-grow relative overflow-auto flex flex-col lg:flex-row items-stretch">
        <div data-org-dots="true" className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none"></div>
        {isWon && (
          <div role="presentation" className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div ref={tChartWinRef} role="dialog" aria-modal="true" aria-labelledby="tchart-victory-title" aria-describedby="tchart-victory-description" data-org-subdialog="true"
              onKeyDown={event => {
                event.stopPropagation();
                if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
                if (event.key !== 'Tab') return;
                const focusable = getGameDialogFocusable(event.currentTarget);
                if (!focusable.length) { event.preventDefault(); return; }
                const first = focusable[0], last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }} className={`relative z-10 bg-white p-8 rounded-3xl text-center shadow-2xl ${reducedMotion ? '' : 'animate-bounce motion-reduce:animate-none'}`}>
              <h2 id="tchart-victory-title" className="text-4xl font-black text-indigo-600 mb-2">{t('concept_map.venn.victory_title') || 'Perfect!'}</h2>
              <p id="tchart-victory-description" className="text-slate-600">{t('games.tchart_sort.victory_desc') || 'You sorted every item into the correct column!'}</p>
              <p className="text-2xl font-black text-amber-700 mt-2">{score} {_alloW2DT("games.ui.pts", "pts")}</p>
              <div className="flex gap-3 mt-4 justify-center">
                <button ref={playAgainRef} type="button" data-org-primary-btn="true" onClick={reset} className="min-h-11 px-6 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"><RefreshCw size={14} aria-hidden="true"/> {t('games.bucket_sort.play_again') || 'Play Again'}</button>
                <button type="button" onClick={onClose} className="min-h-11 px-6 py-2 bg-slate-200 text-slate-800 rounded-full font-bold hover:bg-slate-300 transition-colors focus:ring-2 focus:ring-indigo-500">{t('common.close') || 'Close'}</button>
              </div>
            </div>
            {!reducedMotion && <ConfettiExplosion />}
          </div>
        )}
        {keyboardSelectedItemId && (
          <div role="presentation" className="fixed inset-0 z-[260] flex items-center justify-center bg-black/40 p-4" onClick={cancelTChartSelection}>
            <div
              ref={moveMenuRef}
              data-org-subdialog="true"
              style={{ maxHeight: 'calc(100dvh - 2rem)', overflowY: 'auto' }}
              className={`bg-white p-4 rounded-2xl shadow-2xl border-2 border-indigo-500 flex flex-col gap-2 max-w-md w-full ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in duration-200'}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="tchart-move-menu-title"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                if (event.key === 'Escape') { event.preventDefault(); cancelTChartSelection(); return; }
                if (event.key !== 'Tab') return;
                const focusable = getGameDialogFocusable(event.currentTarget);
                if (!focusable.length) { event.preventDefault(); return; }
                const first = focusable[0], last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }}
            >
              <h4 id="tchart-move-menu-title" className="text-sm font-bold text-slate-700 text-center mb-1">{t('concept_sort.tap_target') || 'Choose a column for the selected item:'}</h4>
              <DiagramSortTip hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle(keyboardSelectedItemId))} t={t} />
              <div className="grid grid-cols-2 gap-2">
                <button type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove('left')} className="min-h-11 px-4 py-3 bg-cyan-100 hover:bg-cyan-200 text-cyan-900 rounded-xl font-bold text-xs transition-colors border border-cyan-300 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2">{leftTitle}</button>
                <button type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove('right')} className="min-h-11 px-4 py-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-900 rounded-xl font-bold text-xs transition-colors border border-indigo-300 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">{rightTitle}</button>
                <button type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove('bank')} className="col-span-2 min-h-11 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs transition-colors border border-slate-400 focus:ring-2 focus:ring-slate-500 focus:ring-offset-2">{t('concept_map.venn.return_bank') || 'Return to bank'}</button>
              </div>
              <button type="button" data-org-inline-btn="true" onClick={cancelTChartSelection} className="min-h-11 mt-1 text-xs text-slate-700 hover:text-slate-900 underline text-center focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 rounded">{t('concept_map.venn.cancel_selection') || 'Cancel'}</button>
            </div>
          </div>
        )}
        {renderColumn('left', leftTitle, leftItems, leftColors)}
        <div className="hidden lg:flex flex-col items-center justify-center w-16 z-20 relative">
          <div data-org-track="true" className="w-0.5 h-full bg-slate-200"></div>
          <div data-org-divider="true" className="absolute top-1/2 -translate-y-1/2 bg-white p-2 rounded-full border-2 border-slate-200 shadow-sm">
            <ArrowRight size={20} className="text-slate-600" aria-hidden="true" />
          </div>
        </div>
        {renderColumn('right', rightTitle, rightItems, rightColors)}
      </div>
      <div data-org-bank="true" className="bg-white border-t border-slate-200 shadow-inner p-4 flex-shrink-0 max-h-[40vh] flex flex-col overflow-x-hidden">
        <div className="max-w-6xl mx-auto w-full min-w-0">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
            <div className="flex items-center gap-3 flex-wrap min-w-0">
              <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider break-words [overflow-wrap:anywhere]">{t('concept_sort.unsorted_cards') || 'Unsorted Items'} ({bankItems.length})</h4>
              {attempts > 0 && (
                <span data-org-status-pill="true" className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">{attempts} {_alloW2DT("games.ui.incorrect_attempt", "incorrect attempt")}{attempts !== 1 ? 's' : ''}</span>
              )}
            </div>
            <button
              type="button"
              onClick={handleResetClick}
              data-org-danger-btn={confirmingReset ? 'true' : undefined}
              className={`min-h-11 px-4 py-1.5 rounded-full text-xs font-bold border focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${reducedMotion ? '' : 'transition-colors'} ${confirmingReset ? `bg-rose-700 text-white border-rose-800 hover:bg-rose-800 ${reducedMotion ? '' : 'animate-pulse motion-reduce:animate-none'}` : 'text-slate-700 hover:bg-slate-100 border-slate-400'}`}
              aria-label={confirmingReset ? _alloW2DT("games.ce_sort.reset_confirm", "Confirm reset — clears the whole board") : _alloW2DT("games.ui.reset_board", "Reset board")}
            >
              {confirmingReset ? 'Press again to confirm' : (t('concept_sort.reset_board') || 'Reset')}
            </button>
          </div>
          <div className="flex flex-wrap gap-3 justify-center overflow-y-auto h-full pb-4 pt-2">
            {bankItems.map(item => renderTChartItem(item, 'bank', 'unsorted items'))}
            {bankItems.length === 0 && !isWon && (
              <div className="text-slate-700 italic font-bold text-sm mt-4 text-center w-full">{t('concept_map.venn.bank_empty') || 'All items sorted!'}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

// ── Shared N-bucket sort engine (powers ConceptMap + Outline sort games) ──
// Shape: data = { topic, buckets: [{id, title}], items: [{id, text, correctBucketId}] }
// theme: { headerGradient, accentColor (tailwind suffix like 'cyan'), title }
const _MultiBucketSortGame = React.memo(({ data, theme, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "", gameKey = "multiBucket" }) => {
  const { t } = useContext(LanguageContext);
  const sortHints = useDiagramSortHints(t, gameKey);
  const reducedMotion = useReducedMotion();
  const scoreTrackerRef = useRef(null);
  if (!scoreTrackerRef.current) scoreTrackerRef.current = makeSortScoreTracker();
  const [items, setItems] = useState([]);
  const [score, setScore] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [activeDropZone, setActiveDropZone] = useState(null);
  const [keyboardSelectedItemId, setKeyboardSelectedItemId] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const moveMenuRef = useRef(null);
  const confirmResetTimerRef = useRef(null);
  const gameContainerRef = useRef(null);
  const playAgainRef = useRef(null);
  const multiBucketCloseRef = useRef(null);
  const multiBucketWinRef = useRef(null);
  useGameDialogFocus(gameContainerRef, multiBucketCloseRef, onClose);
  useEffect(() => () => {
    if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
  }, []);
  useEffect(() => { if (isWon && playAgainRef.current) playAgainRef.current.focus(); }, [isWon]);
  const buckets = useMemo(() => Array.isArray(data?.buckets) ? data.buckets : [], [data]);
  const dataFingerprint = useMemo(() => {
    if (!data) return '';
    return JSON.stringify([data.buckets || [], data.items || []]);
  }, [data]);
  useEffect(() => {
    if (!dataFingerprint || !data) return;
    const all = (Array.isArray(data.items) ? data.items : []).filter(it => it != null).map((it, i) => ({
      id: (typeof it === 'object' && it.id) || `mb-${i}-${Math.random().toString(36).substr(2,6)}`,
      text: typeof it === 'object' ? String(it.text || it.label || it.title || '') : String(it),
      correctBucketId: typeof it === 'object' ? it.correctBucketId : null,
      currentBucketId: 'bank'
    })).filter(entry => entry.text.trim());
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
    setItems(all);
    setScore(0); setIsWon(false); setAttempts(0); setKeyboardSelectedItemId(null);
    setConfirmingReset(false);
    setAnnouncement(`${titleText} ready. ${all.length} items are in the bank.`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataFingerprint]);
  useEffect(() => {
    if (keyboardSelectedItemId && moveMenuRef.current) {
      const firstBtn = moveMenuRef.current.querySelector('button');
      if (firstBtn) firstBtn.focus();
    }
  }, [keyboardSelectedItemId]);
  const placeItem = (item, targetBucketId) => {
    sortHints.clear();
    if (targetBucketId === 'bank') {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentBucketId: 'bank' } : i));
      if (playSound) playSound('click');
      setAnnouncement(`Moved "${item.text}" back to the bank.`);
      return;
    }
    const bucket = buckets.find(b => b.id === targetBucketId);
    const bucketLabel = bucket ? bucket.title : targetBucketId;
    if (item.correctBucketId === targetBucketId) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentBucketId: targetBucketId } : i));
      const delta = scoreTrackerRef.current.correct(item.id);
       if (delta > 0) setScore(s => s + delta);
      if (playSound) playSound('correct');
      setAnnouncement(`Correct! "${item.text}" belongs in ${bucketLabel}.`);
    } else {
      setAttempts(a => a + 1);
      setScore(s => Math.max(0, s + scoreTrackerRef.current.incorrect(item.id)));
      if (playSound) playSound('incorrect');
      const sortHint = sortHints.showMistake(item.id);
      setAnnouncement(`Incorrect. "${item.text}" does not belong in ${bucketLabel}. ${sortHint}`);
    }
  };
  const focusMultiBucketItem = (itemId) => {
    window.setTimeout(() => {
      const dialog = gameContainerRef.current;
      if (dialog?.querySelector('[aria-labelledby="mb-victory-title"]')) playAgainRef.current?.focus();
      else Array.from(dialog?.querySelectorAll('[data-multi-bucket-item-id]') || []).find(el => el.getAttribute('data-multi-bucket-item-id') === String(itemId))?.focus();
    }, 0);
  };
  const cancelMultiBucketSelection = () => {
    const itemId = keyboardSelectedItemId;
    setKeyboardSelectedItemId(null);
    setAnnouncement('Selection cancelled.');
    if (itemId) focusMultiBucketItem(itemId);
  };
  const toggleMultiBucketSelection = (event, item) => {
    event.stopPropagation();
    if (keyboardSelectedItemId === item.id) { cancelMultiBucketSelection(); return; }
    sortHints.clear();
    setKeyboardSelectedItemId(item.id);
    setAnnouncement(`Selected: ${item.text}. Choose a destination.`);
    if (playSound) playSound('click');
  };
  const handleKeyboardMove = (bucketId) => {
    if (!keyboardSelectedItemId) return;
    const item = items.find(i => i.id === keyboardSelectedItemId);
    if (!item) return;
    const itemId = item.id;
    placeItem(item, bucketId);
    setKeyboardSelectedItemId(null);
    focusMultiBucketItem(itemId);
  };
  const handleDragStart = (e, item) => { setDraggedItem(item); e.dataTransfer.effectAllowed = 'move'; };
  const handleDragOver = (e, bucketId) => { e.preventDefault(); setActiveDropZone(bucketId); };
  const handleDragLeave = () => setActiveDropZone(null);
  const handleDrop = (e, bucketId) => {
    e.preventDefault();
    setActiveDropZone(null);
    if (!draggedItem) return;
    placeItem(draggedItem, bucketId);
    setDraggedItem(null);
  };
  useEffect(() => {
    if (!isWon && items.length > 0 && items.every(i => i.currentBucketId !== 'bank')) {
      const allCorrect = items.every(i => i.currentBucketId === i.correctBucketId);
      if (allCorrect) {
        setIsWon(true);
        setAnnouncement(`${t('concept_map.venn.victory_title') || 'Perfect!'}. ${t('common.score') || 'Score'}: ${score}`);
        if (onScoreUpdate) onScoreUpdate(score, theme?.title || 'Sort');
        if (playSound) playSound('correct');
        if (onGameComplete) {
          onGameComplete(gameKey, { score, itemsSorted: items.length, totalItems: items.length, incorrectAttempts: attempts });
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, isWon]);
  const reset = () => {
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
    const shuffled = [...items].map(i => ({ ...i, currentBucketId: 'bank' }));
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setItems(shuffled); setScore(0); setIsWon(false); setAttempts(0);
    setKeyboardSelectedItemId(null); setConfirmingReset(false);
    setAnnouncement(t('games.bucket_sort.reset_announcement') || 'Board reset. All items returned to the bank.');
    window.setTimeout(() => gameContainerRef.current?.focus(), 0);
  };
  const handleResetClick = () => {
    if (confirmingReset) {
      if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
      setConfirmingReset(false);
      reset();
      return;
    }
    setConfirmingReset(true);
    setAnnouncement('Press Reset again to confirm clearing the board, or wait to cancel.');
    if (confirmResetTimerRef.current) clearTimeout(confirmResetTimerRef.current);
    confirmResetTimerRef.current = setTimeout(() => {
      setConfirmingReset(false);
      setAnnouncement(t('games.bucket_sort.reset_cancelled') || 'Reset cancelled.');
    }, 3000);
  };
  const bankItems = useMemo(() => items.filter(i => i.currentBucketId === 'bank'), [items]);
  const itemsByBucket = useMemo(() => {
    const map = {};
    buckets.forEach(b => { map[b.id] = []; });
    items.forEach(i => { if (i.currentBucketId !== 'bank' && map[i.currentBucketId]) map[i.currentBucketId].push(i); });
    return map;
  }, [items, buckets]);
  const accent = theme?.accentColor || 'indigo';
  const headerGradient = theme?.headerGradient || `from-${accent}-700 to-purple-700`;
  const titleText = theme?.title || (t('games.bucket_sort.title') || 'Sort');
  const renderMultiBucketItem = (item, locationLabel, isBank = false) => {
    const selected = keyboardSelectedItemId === item.id;
    return (
      <div
        key={item.id}
        data-org-card="true"
        data-org-state={selected ? 'selected' : 'idle'}
        draggable={isBank}
        onDragStart={isBank ? (event) => handleDragStart(event, item) : undefined}
        className={`flex items-center gap-1 rounded-lg bg-white shadow-sm border border-slate-300 ${selected ? 'ring-4 ring-yellow-400 border-yellow-500 z-30' : ''} ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in duration-300'}`}
      >
        <button
          type="button"
          data-org-card-btn="true"
          data-multi-bucket-item-id={item.id}
          aria-pressed={selected}
          aria-label={_alloW2DT("games.ui.press_to", "{v1}, {v2}. Press to {v3}.", { v1: item.text, v2: locationLabel, v3: selected ? 'cancel selection' : 'select and move' })}
          onClick={(event) => toggleMultiBucketSelection(event, item)}
          className={`min-h-11 flex-1 px-3 py-2 rounded-lg text-center font-bold focus:ring-2 focus:ring-offset-2 ${isBank ? 'text-sm text-slate-800 hover:bg-indigo-50 hover:text-indigo-900 focus:ring-indigo-500' : `text-xs text-${accent}-800 border-s-4 border-${accent}-400 hover:bg-${accent}-50 focus:ring-${accent}-500`} ${selected && !reducedMotion ? 'scale-105' : ''}`}
        >
          {item.text}
        </button>
        <SpeakButton text={item.text} size={11} />
      </div>
    );
  };
  return (
    <div ref={gameContainerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="multi-bucket-game-title" data-organizer-game="multi-bucket" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col overflow-x-hidden${reducedMotion ? '' : ' animate-in motion-reduce:animate-none zoom-in-95'}` }>
      <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
      <div data-game-header="true" className={`bg-gradient-to-r ${headerGradient} p-4 text-white flex flex-wrap justify-between items-center gap-3 shadow-md z-30`}>
        <div>
          <h3 id="multi-bucket-game-title" className="font-bold text-xl flex items-center gap-2"><ArrowRight size={24} aria-hidden="true"/> {titleText}</h3>
          {topicTitle && <p className="text-xs text-white/95 mt-0.5">{topicTitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!isWon && !keyboardSelectedItemId && <DiagramSortTipButton hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle())} t={t} tipId="multi-bucket-sort-tip-panel" />}
          <div data-org-score="true" className="min-h-11 flex items-center bg-slate-950/35 px-4 py-1 rounded-full font-bold text-yellow-100 border border-white/40">{t('common.score') || 'Score'}: {score}</div>
          <GameThemeToggle />
          <button ref={multiBucketCloseRef} type="button" onClick={onClose} className="min-h-11 flex items-center gap-1 text-xs font-bold bg-slate-950/30 hover:bg-slate-950/45 px-3 py-1.5 rounded-full transition-colors border border-white/40 focus:ring-2 focus:ring-white">
            <ArrowDown className="rotate-90" size={14} aria-hidden="true"/> {t('concept_map.venn.back_to_editor') || 'Back'}
          </button>
        </div>
      </div>
      {!isWon && !keyboardSelectedItemId && <DiagramSortTipBanner hints={sortHints} tipId="multi-bucket-sort-tip-panel" />}
      <div data-org-canvas="true" className="flex-grow relative overflow-y-auto">
        <div data-org-dots="true" className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none"></div>
        {isWon && (
          <div role="presentation" className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div ref={multiBucketWinRef} role="dialog" aria-modal="true" aria-labelledby="mb-victory-title" aria-describedby="mb-victory-description" data-org-subdialog="true"
              onKeyDown={event => {
                event.stopPropagation();
                if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
                if (event.key !== 'Tab') return;
                const focusable = getGameDialogFocusable(event.currentTarget);
                if (!focusable.length) { event.preventDefault(); return; }
                const first = focusable[0], last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }} className={`relative z-10 bg-white p-8 rounded-3xl text-center shadow-2xl ${!reducedMotion ? 'animate-bounce motion-reduce:animate-none' : ''}`}>
              <h2 id="mb-victory-title" className="text-4xl font-black text-indigo-600 mb-2">{t('concept_map.venn.victory_title') || 'Perfect!'}</h2>
              <p id="mb-victory-description" className="text-slate-600">{t('games.bucket_sort.victory_desc') || 'You sorted every item correctly!'}</p>
              <p className="text-2xl font-black text-amber-700 mt-2">{score} {_alloW2DT("games.ui.pts", "pts")}</p>
              <div className="flex gap-3 mt-4 justify-center">
                <button ref={playAgainRef} type="button" data-org-primary-btn="true" onClick={reset} className="min-h-11 px-6 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"><RefreshCw size={14} aria-hidden="true"/> {t('games.memory.play_again') || 'Play Again'}</button>
                <button type="button" onClick={onClose} className="min-h-11 px-6 py-2 bg-slate-200 text-slate-800 rounded-full font-bold hover:bg-slate-300 transition-colors focus:ring-2 focus:ring-indigo-500">{t('common.close') || 'Close'}</button>
              </div>
            </div>
            {!reducedMotion && <ConfettiExplosion />}
          </div>
        )}
        {keyboardSelectedItemId && (
          <div role="presentation" className="fixed inset-0 z-[260] flex items-center justify-center bg-black/40 p-4" onClick={cancelMultiBucketSelection}>
            <div
              ref={moveMenuRef}
              data-org-subdialog="true"
              style={{ maxHeight: 'calc(100dvh - 2rem)', overflowY: 'auto' }}
              className={`bg-white p-4 rounded-2xl shadow-2xl border-2 border-indigo-500 flex flex-col gap-2 max-w-md w-full${reducedMotion ? '' : ' animate-in motion-reduce:animate-none zoom-in duration-200'}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="multi-bucket-move-title"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                if (event.key === 'Escape') { event.preventDefault(); cancelMultiBucketSelection(); return; }
                if (event.key !== 'Tab') return;
                const focusable = getGameDialogFocusable(event.currentTarget);
                if (!focusable.length) { event.preventDefault(); return; }
                const first = focusable[0], last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }}
            >
              <h4 id="multi-bucket-move-title" className="text-sm font-bold text-slate-700 text-center mb-1">{t('games.choose_destination_aria') || 'Choose a destination'}</h4>
              <DiagramSortTip hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle(keyboardSelectedItemId))} t={t} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {buckets.map(b => (
                  <button key={b.id} type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove(b.id)} className={`min-h-11 px-4 py-3 bg-${accent}-100 hover:bg-${accent}-200 text-${accent}-900 rounded-xl font-bold text-xs transition-colors border border-${accent}-300 focus:ring-2 focus:ring-${accent}-500 focus:ring-offset-2`}>{b.title}</button>
                ))}
                <button type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove('bank')} className="min-h-11 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs transition-colors border border-slate-400 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">{t('concept_map.venn.return_bank') || 'Return to bank'}</button>
                <button type="button" data-org-inline-btn="true" onClick={cancelMultiBucketSelection} className="min-h-11 px-4 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-md text-slate-700 hover:text-slate-900 underline text-center">{t('concept_map.venn.cancel_selection') || 'Cancel'}</button>
              </div>
            </div>
          </div>
        )}        <div className={`p-4 grid gap-4 ${buckets.length <= 2 ? 'grid-cols-1 md:grid-cols-2' : buckets.length <= 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
          {buckets.map(b => {
            const placed = itemsByBucket[b.id] || [];
            const isActive = activeDropZone === b.id;
            return (
              <div
                key={b.id}
                role="group"
                aria-label={_alloW2DT("games.ui.bucket", "Bucket: {v1}", { v1: b.title })}
                onDrop={(e) => handleDrop(e, b.id)}
                onDragOver={(e) => handleDragOver(e, b.id)}
                onDragLeave={handleDragLeave}
                data-org-zone="true"
                data-org-zone-active={isActive ? 'true' : 'false'}
                className={`flex flex-col items-stretch p-4 rounded-2xl border-2 min-h-[140px] relative z-10 bg-white shadow-sm ${!reducedMotion ? 'transition-all' : ''} ${isActive ? `border-${accent}-500 ring-4 ring-${accent}-200 ${!reducedMotion ? 'scale-[1.02]' : ''} shadow-md` : `border-${accent}-200`}`}
              >
                <div data-org-zone-header="true" className={`flex items-center justify-center gap-2 text-center font-black uppercase tracking-wider text-sm py-1.5 px-2 mb-2 rounded-md bg-${accent}-100 text-${accent}-900 border border-${accent}-200`}><span>{b.title}</span><SpeakButton text={b.title} size={12} /></div>
                <div className="flex flex-wrap gap-1.5 justify-center content-start flex-grow p-1">
                  {placed.map(item => renderMultiBucketItem(item, `sorted into ${b.title}`))}
                  {placed.length === 0 && <div className="text-slate-700 italic text-xs mt-3 text-center w-full">{t('concept_sort.drop_placeholder') || 'Drop here'}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div data-org-bank="true" className="bg-white border-t border-slate-200 shadow-inner p-4 flex-shrink-0 max-h-[35vh] flex flex-col overflow-x-hidden">
        <div className="max-w-6xl mx-auto w-full min-w-0">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
            <div className="flex items-center gap-3 flex-wrap min-w-0">
              <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider break-words [overflow-wrap:anywhere]">{t('concept_sort.unsorted_cards') || 'Unsorted Items'} ({bankItems.length})</h4>
              {attempts > 0 && (
                <span data-org-status-pill="true" className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">{attempts} {_alloW2DT("games.ui.incorrect_attempt", "incorrect attempt")}{attempts !== 1 ? 's' : ''}</span>
              )}
            </div>
            <button
              type="button"
              onClick={handleResetClick}
              data-org-danger-btn={confirmingReset ? 'true' : undefined}
              className={`min-h-11 px-4 py-1.5 rounded-full text-xs font-bold border transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${confirmingReset ? `bg-rose-700 text-white border-rose-800 hover:bg-rose-800 ${!reducedMotion ? 'animate-pulse motion-reduce:animate-none' : ''}` : 'text-slate-700 hover:bg-slate-100 border-slate-400'}`}
              aria-label={confirmingReset ? _alloW2DT("games.ce_sort.reset_confirm", "Confirm reset — clears the whole board") : _alloW2DT("games.ui.reset_board", "Reset board")}
            >
              {confirmingReset ? 'Press again to confirm' : (t('concept_sort.reset_board') || 'Reset')}
            </button>
          </div>
          <div className="flex flex-wrap gap-3 justify-center overflow-y-auto h-full pb-4 pt-2">
            {bankItems.map(item => renderMultiBucketItem(item, 'unsorted in the bank', true))}
            {bankItems.length === 0 && !isWon && (
              <div className="text-slate-700 italic font-bold text-sm mt-4 text-center w-full">{t('concept_map.venn.bank_empty') || 'All items sorted!'}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

// ── ConceptMapSortGame — drag attributes onto the correct branch nodes ──
// Maps outline branches → buckets; each branch.items[] → items with that branch as correct.
const ConceptMapSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const adapted = useMemo(() => {
    const branches = Array.isArray(data?.branches) ? data.branches : [];
    const buckets = branches.map((b, bi) => ({ id: `cm-b-${bi}`, title: b.title || _alloW2DT("games.ui.branch", "Branch {v1}", { v1: bi+1 }) }));
    const items = [];
    branches.forEach((b, bi) => {
      (Array.isArray(b?.items) ? b.items : []).forEach((it, ii) => {
        if (it == null) return;
        const text = typeof it === 'object' ? String(it.text || it.label || it.title || '') : String(it);
        if (text.trim()) items.push({ id: `cm-i-${bi}-${ii}`, text, correctBucketId: `cm-b-${bi}` });
      });
    });
    return { buckets, items };
  }, [data]);
  return (
    <_MultiBucketSortGame
      data={adapted}
      theme={{ accentColor: 'emerald', headerGradient: 'from-emerald-700 to-teal-700', title: _alloW2DT("games.concept_map_sort.title", "Concept Map Sort") }}
      onClose={onClose}
      playSound={playSound}
      topicTitle={topicTitle}
      onScoreUpdate={onScoreUpdate}
      onGameComplete={onGameComplete}
      gameKey="conceptMapSort"
    />
  );
});

// ── ProblemSolutionSortGame — match details to source-grounded solution paths ──
const ProblemSolutionSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const { t } = useContext(LanguageContext);
  const adapted = useMemo(() => {
    const branches = Array.isArray(data?.branches) ? data.branches : [];
    // Match the diagram's actual solution paths. Array order is not a defensible priority ranking.
    const buckets = branches.map((branch, index) => ({ id: `pl-b-${index}`, title: branch.title || _alloW2DT("games.ui.solution", "Solution {v1}", { v1: index + 1 }) }));
    const items = [];
    branches.forEach((branch, bi) => {
      (Array.isArray(branch?.items) ? branch.items : []).forEach((item, ii) => {
        const text = typeof item === 'object' && item !== null ? (item.text || item.label || '') : String(item ?? '');
        if (text.trim()) items.push({ id: `pl-i-${bi}-${ii}`, text, correctBucketId: `pl-b-${bi}` });
      });
    });
    return { buckets, items };
  }, [data]);
  return (
    <_MultiBucketSortGame
      data={adapted}
      theme={{ accentColor: 'rose', headerGradient: 'from-rose-700 to-pink-700', title: (t('games.problem_solution_sort.match_btn') === 'games.problem_solution_sort.match_btn' ? 'Match Details to Solutions' : (t('games.problem_solution_sort.match_btn') || 'Match Details to Solutions')) }}
      onClose={onClose}
      playSound={playSound}
      topicTitle={topicTitle}
      onScoreUpdate={onScoreUpdate}
      onGameComplete={onGameComplete}
      gameKey="problemSolutionSort"
    />
  );
});

// ── FishboneSortGame — drag specific causes onto their correct category bone ──
// Maps fishbone branches → buckets; each branch.items[] → items with that branch as correct.
const FishboneSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const adapted = useMemo(() => {
    const branches = Array.isArray(data?.branches) ? data.branches : [];
    const buckets = branches.map((b, bi) => ({ id: `fb-b-${bi}`, title: b.title || _alloW2DT("games.ui.category", "Category {v1}", { v1: bi+1 }) }));
    const items = [];
    branches.forEach((b, bi) => {
      (Array.isArray(b?.items) ? b.items : []).forEach((it, ii) => {
        if (it == null) return;
        const text = typeof it === 'object' ? String(it.text || it.label || it.title || '') : String(it);
        if (text.trim()) items.push({ id: `fb-i-${bi}-${ii}`, text, correctBucketId: `fb-b-${bi}` });
      });
    });
    return { buckets, items };
  }, [data]);
  return (
    <_MultiBucketSortGame
      data={adapted}
      theme={{ accentColor: 'violet', headerGradient: 'from-violet-700 to-fuchsia-700', title: _alloW2DT("games.fishbone_sort.title", "Fishbone Sort") }}
      onClose={onClose}
      playSound={playSound}
      topicTitle={topicTitle}
      onScoreUpdate={onScoreUpdate}
      onGameComplete={onGameComplete}
      gameKey="fishboneSort"
    />
  );
});

// ── OutlineSortGame — drag sub-items under their correct heading ──
const OutlineSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const adapted = useMemo(() => {
    const branches = Array.isArray(data?.branches) ? data.branches : [];
    const buckets = branches.map((b, bi) => ({ id: `ol-b-${bi}`, title: b.title || _alloW2DT("games.ui.heading", "Heading {v1}", { v1: bi+1 }) }));
    const items = [];
    branches.forEach((b, bi) => {
      (Array.isArray(b?.items) ? b.items : []).forEach((it, ii) => {
        if (it == null) return;
        const text = typeof it === 'object' ? String(it.text || it.label || it.title || '') : String(it);
        if (text.trim()) items.push({ id: `ol-i-${bi}-${ii}`, text, correctBucketId: `ol-b-${bi}` });
      });
    });
    return { buckets, items };
  }, [data]);
  return (
    <_MultiBucketSortGame
      data={adapted}
      theme={{ accentColor: 'amber', headerGradient: 'from-amber-800 to-orange-800', title: data?.activityLabel || _alloW2DT("games.outline_sort.title", "Outline Sort") }}
      onClose={onClose}
      playSound={playSound}
      topicTitle={topicTitle}
      onScoreUpdate={onScoreUpdate}
      onGameComplete={onGameComplete}
      gameKey="outlineSort"
    />
  );
});

const PipelineBuilderGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const { t } = useContext(LanguageContext);
  const containerRef = useRef(null);
  const nodeRefs = useRef({});
  const pipelineDialogRef = useRef(null);
  const pipelineCloseRef = useRef(null);
  const pipelineWinRef = useRef(null);
  const pipelinePlayAgainRef = useRef(null);
  useGameDialogFocus(pipelineDialogRef, pipelineCloseRef, onClose);
  const [shuffledSteps, setShuffledSteps] = useState([]);
  const [connections, setConnections] = useState([]);
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState(null);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  useEffect(() => { if (isComplete) pipelinePlayAgainRef.current?.focus(); }, [isComplete]);
  const [arrowCoords, setArrowCoords] = useState([]);
  const [announcement, setAnnouncement] = useState('');
  const [keyboardSelectedId, setKeyboardSelectedId] = useState(null);
  const moveMenuRef = useRef(null);
  const [nodePositions, setNodePositions] = useState({});
  const dragRef = useRef({ active: false, id: null, startX: 0, startY: 0, origX: 0, origY: 0 });
  const dragCleanupRef = useRef(null);
  const rewardedConnectionKeysRef = useRef(new Set());
  const validationTimerRef = useRef(null);
  useEffect(() => () => {
    if (typeof dragCleanupRef.current === 'function') {
      dragCleanupRef.current();
      dragCleanupRef.current = null;
    }
  }, []);

  const pipelineDataRef = useRef(data);
  pipelineDataRef.current = data;

  const getStepTargets = useCallback((origIdx) => {
    const pipelineData = pipelineDataRef.current;
    const stepCount = pipelineData?.steps?.length || 0;
    const rawTargets = pipelineData?.steps?.[origIdx]?.connectsTo;
    if (Array.isArray(rawTargets)) {
      const validTargets = [...new Set(rawTargets
        .map(target => Number(target))
        .filter(target => Number.isInteger(target) && target >= 0 && target < stepCount && target !== origIdx))];
      if (validTargets.length > 0) return validTargets;
    }
    return origIdx < stepCount - 1 ? [origIdx + 1] : [];
  }, []);

  // Serialize all game-relevant data so parent renders do not reset the board,
  // while genuine edits to labels, details, or branch destinations do.
  const dataFingerprint = useMemo(() => {
    if (!data?.steps?.length) return '';
    return JSON.stringify(data.steps.map((s, i) => typeof s === 'string'
      ? { title: s, items: [], connectsTo: i < data.steps.length - 1 ? [i + 1] : [] }
      : {
          title: s.title || '',
          items: Array.isArray(s.items) ? s.items : [],
          connectsTo: getStepTargets(i),
        }));
  }, [data, getStepTargets]);

  useEffect(() => {
    if (!dataFingerprint || !data?.steps?.length) return;
    if (validationTimerRef.current) {
      window.clearTimeout(validationTimerRef.current);
      validationTimerRef.current = null;
    }
    const steps = data.steps.map((s, i) => ({
      id: `pb-${i}-${Math.random().toString(36).substr(2,6)}`,
      title: typeof s === 'string' ? s : (s && typeof s === 'object' ? String(s.title || s.text || s.label || `Step ${i + 1}`) : String(s ?? `Step ${i + 1}`)),
      items: (s && Array.isArray(s.items)) ? s.items : [],
      connectsTo: getStepTargets(i),
      originalIndex: i,
    }));
    const shuffled = [...steps];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setShuffledSteps(shuffled);
    setConnections([]);
    setResults(null);
    setScore(0);
    setIsComplete(false);
    setConnectingFrom(null);
    setChecked(false);
    setNodePositions({});
    rewardedConnectionKeysRef.current = new Set();
  }, [dataFingerprint, getStepTargets]);

  useEffect(() => () => {
    if (validationTimerRef.current) window.clearTimeout(validationTimerRef.current);
  }, []);

  // Build the set of correct connections from data
  const correctConnectionSet = useMemo(() => {
    const set = new Set();
    if (!data?.steps?.length) return set;
    data.steps.forEach((_step, i) => {
      getStepTargets(i).forEach(target => set.add(`${i}->${target}`));
    });
    return set;
  }, [dataFingerprint, getStepTargets]);

  const totalRequired = correctConnectionSet.size;

  // How many outgoing connections does a node need?
  const getRequiredOutCount = (origIdx) => {
    return getStepTargets(origIdx).length;
  };

  const addConnection = useCallback((fromId, toId, requiredOut) => {
    setConnections(prev => {
      // Keep a single copy of an edge, but allow several branches to converge
      // on the same target node. A merge is a valid flow-chart relationship.
      let next = prev.filter(c => !(c.fromId === fromId && c.toId === toId));
      const maxOutgoing = Math.max(1, requiredOut);
      const outgoing = next.filter(c => c.fromId === fromId);
      if (maxOutgoing === 1) {
        next = next.filter(c => c.fromId !== fromId);
      } else if (outgoing.length >= maxOutgoing) {
        const oldest = outgoing[0];
        next = next.filter(c => c !== oldest);
      }
      return [...next, { fromId, toId }];
    });
  }, []);

  // Recalculate arrow positions
  const recalcArrows = useCallback(() => {
    if (!containerRef.current || connections.length === 0) {
      setArrowCoords([]);
      return;
    }
    const containerRect = containerRef.current.getBoundingClientRect();
    const coords = connections.map(conn => {
      const fromEl = nodeRefs.current[conn.fromId];
      const toEl = nodeRefs.current[conn.toId];
      if (!fromEl || !toEl) return null;
      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      return {
        x1: fromRect.right - containerRect.left - 4,
        y1: fromRect.top + fromRect.height / 2 - containerRect.top,
        x2: toRect.left - containerRect.left + 4,
        y2: toRect.top + toRect.height / 2 - containerRect.top,
        fromId: conn.fromId,
        toId: conn.toId,
      };
    }).filter(Boolean);
    setArrowCoords(coords);
  }, [connections, nodePositions]);

  useEffect(() => {
    const timer = setTimeout(recalcArrows, 50);
    return () => clearTimeout(timer);
  }, [connections, shuffledSteps, checked, recalcArrows, nodePositions]);

  useEffect(() => {
    const handleResize = () => recalcArrows();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [recalcArrows]);

  useEffect(() => {
    if (keyboardSelectedId && moveMenuRef.current) {
      const firstBtn = moveMenuRef.current.querySelector('button');
      if (firstBtn) firstBtn.focus();
    }
  }, [keyboardSelectedId]);

  const handleNodeClick = (nodeId) => {
    if (isComplete || checked) return;
    if (connectingFrom === null) {
      setConnectingFrom(nodeId);
      setAnnouncement(`Selected step "${shuffledSteps.find(s => s.id === nodeId)?.title}". Now click the next step to connect.`);
      if (playSound) playSound('click');
    } else if (connectingFrom === nodeId) {
      setConnectingFrom(null);
      setAnnouncement('Connection cancelled.');
    } else {
      // For branching nodes, allow multiple outgoing connections
      const fromStep = shuffledSteps.find(s => s.id === connectingFrom);
      const requiredOut = getRequiredOutCount(fromStep?.originalIndex);
      addConnection(connectingFrom, nodeId, requiredOut);
      const toStep = shuffledSteps.find(s => s.id === nodeId);
      const outgoingTargets = new Set(connections.filter(c => c.fromId === connectingFrom).map(c => c.toId));
      outgoingTargets.add(nodeId);
      const remainingBranches = Math.max(0, requiredOut - outgoingTargets.size);
      setAnnouncement(remainingBranches > 0
        ? `Connected "${fromStep?.title}" → "${toStep?.title}". Choose ${remainingBranches} more branch destination${remainingBranches === 1 ? '' : 's'}.`
        : `Connected "${fromStep?.title}" → "${toStep?.title}".`);
      setConnectingFrom(remainingBranches > 0 ? connectingFrom : null);
      if (playSound) playSound('click');
    }
  };

  const handleNodeKeyDown = (e, nodeId) => {
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (isComplete || checked) return;
      if (keyboardSelectedId === nodeId) {
        setKeyboardSelectedId(null);
        setAnnouncement('Selection cancelled.');
      } else if (keyboardSelectedId) {
        // For branching, allow multiple outgoing
        const kbStep = shuffledSteps.find(s => s.id === keyboardSelectedId);
        const requiredOut = getRequiredOutCount(kbStep?.originalIndex);
        addConnection(keyboardSelectedId, nodeId, requiredOut);
        const outgoingTargets = new Set(connections.filter(c => c.fromId === keyboardSelectedId).map(c => c.toId));
        outgoingTargets.add(nodeId);
        const remainingBranches = Math.max(0, requiredOut - outgoingTargets.size);
        setAnnouncement(remainingBranches > 0
          ? `Connected steps. Select ${remainingBranches} more branch destination${remainingBranches === 1 ? '' : 's'}.`
          : 'Connected steps.');
        setKeyboardSelectedId(remainingBranches > 0 ? keyboardSelectedId : null);
        if (playSound) playSound('click');
      } else {
        setKeyboardSelectedId(nodeId);
        setAnnouncement(`Selected. Press Enter on another step to connect.`);
        if (playSound) playSound('click');
      }
    }
  };

  const handleCheck = () => {
    if (connections.length === 0) return;
    const nodeMap = {};
    shuffledSteps.forEach(n => { nodeMap[n.id] = n; });
    let correctCount = 0;
    let incorrectCount = 0;
    let newlyCorrectCount = 0;
    const resultList = connections.map(conn => {
      if (!nodeMap[conn.fromId] || !nodeMap[conn.toId]) {
        incorrectCount++;
        return { ...conn, correct: false };
      }
      const fromOrig = nodeMap[conn.fromId].originalIndex;
      const toOrig = nodeMap[conn.toId].originalIndex;
      const connKey = `${fromOrig}->${toOrig}`;
      const isCorrect = correctConnectionSet.has(connKey);
      if (isCorrect) {
        correctCount++;
        if (!rewardedConnectionKeysRef.current.has(connKey)) {
          rewardedConnectionKeysRef.current.add(connKey);
          newlyCorrectCount++;
        }
      } else incorrectCount++;
      return { ...conn, correct: isCorrect };
    });
    setResults(resultList);
    setChecked(true);
    const missingCount = Math.max(0, totalRequired - correctCount);
    const points = newlyCorrectCount * 20 - incorrectCount * 5;
    const newScore = Math.max(0, score + points);
    setScore(newScore);
    if (onScoreUpdate) onScoreUpdate(newScore, "Pipeline Builder");
    if (correctCount === totalRequired && incorrectCount === 0) {
      setIsComplete(true);
      if (playSound) playSound('correct');
      if (onGameComplete) onGameComplete('pipelineBuilder', { score: newScore, connectionsBuilt: correctCount, totalConnections: totalRequired });
      setAnnouncement('Pipeline complete! All connections are correct!');
    } else {
      if (playSound) playSound('incorrect');
      const retryGuidance = incorrectCount > 0
        ? 'Incorrect connections will be removed.'
        : 'Add the missing connections and check again.';
      setAnnouncement(`${correctCount} correct, ${incorrectCount} incorrect, ${missingCount} still missing. ${retryGuidance}`);
      validationTimerRef.current = window.setTimeout(() => {
        const correctConns = connections.filter(c => {
          if (!nodeMap[c.fromId] || !nodeMap[c.toId]) return false;
          const fromOrig = nodeMap[c.fromId].originalIndex;
          const toOrig = nodeMap[c.toId].originalIndex;
          return correctConnectionSet.has(`${fromOrig}->${toOrig}`);
        });
        setConnections(correctConns);
        setResults(null);
        setChecked(false);
        validationTimerRef.current = null;
      }, 2500);
    }
  };

  const handleReset = () => {
    if (validationTimerRef.current) {
      window.clearTimeout(validationTimerRef.current);
      validationTimerRef.current = null;
    }
    const steps = [...shuffledSteps];
    for (let i = steps.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [steps[i], steps[j]] = [steps[j], steps[i]];
    }
    setShuffledSteps(steps);
    setConnections([]);
    setConnectingFrom(null);
    setResults(null);
    setChecked(false);
    setScore(0);
    setIsComplete(false);
    setKeyboardSelectedId(null);
    setNodePositions({});
    rewardedConnectionKeysRef.current = new Set();
    window.setTimeout(() => pipelineDialogRef.current?.focus(), 0);
  };

  // Drag-to-reposition handlers
  const handleGripDown = (e, stepId) => {
    e.stopPropagation();
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const el = nodeRefs.current[stepId];
    if (!el) return;
    const pos = nodePositions[stepId] || { x: 0, y: 0 };
    dragRef.current = { active: true, id: stepId, startX: clientX, startY: clientY, origX: pos.x, origY: pos.y };
    const handleMove = (ev) => {
      if (!dragRef.current.active) return;
      if (ev.touches && ev.cancelable) ev.preventDefault();
      const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
      const dx = cx - dragRef.current.startX;
      const dy = cy - dragRef.current.startY;
      setNodePositions(prev => ({
        ...prev,
        [stepId]: { x: dragRef.current.origX + dx, y: dragRef.current.origY + dy }
      }));
    };
    const handleUp = () => {
      dragRef.current.active = false;
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
      window.removeEventListener('touchcancel', handleUp);
      dragCleanupRef.current = null;
      recalcArrows();
    };
    if (typeof dragCleanupRef.current === 'function') dragCleanupRef.current();
    dragCleanupRef.current = () => {
      dragRef.current.active = false;
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
      window.removeEventListener('touchcancel', handleUp);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleUp);
    window.addEventListener('touchcancel', handleUp);
  };

  const getConnResult = (nodeId) => {
    if (!results) return null;
    const incidentResults = results.filter(r => r.fromId === nodeId || r.toId === nodeId);
    if (incidentResults.length === 0) return null;
    return { correct: incidentResults.every(result => result.correct) };
  };

  const isConnectedFrom = (nodeId) => connections.some(c => c.fromId === nodeId);
  const isConnectedTo = (nodeId) => connections.some(c => c.toId === nodeId);

  if (shuffledSteps.length < 2) {
    // First render, before the effect shuffles real steps: no false "need two steps" alert.
    if (Array.isArray(data?.steps) && data.steps.length >= 2) return null;
    return (
      <div ref={pipelineDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="pipeline-game-title" data-organizer-game="pipeline" className="fixed inset-0 z-[200] bg-slate-50 flex flex-col">
        <div data-game-header="true" className="bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-700 p-4 text-white flex justify-between items-center shadow-md">
          <h3 id="pipeline-game-title" className="font-bold text-xl flex items-center gap-2">
            <GitMerge size={24} aria-hidden="true" /> {t('games.pipeline.title') || 'Pipeline Builder'}
          </h3>
          <button ref={pipelineCloseRef} type="button" onClick={onClose} aria-label={t('common.close') || 'Close'} className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg bg-slate-950/30 hover:bg-slate-950/45 border border-white/40 text-white px-3 font-bold">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div data-org-canvas="true" className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <p role="alert" className="text-base font-bold text-slate-800 max-w-md">{t('games.pipeline.need_two_steps') || 'Add at least two steps to play Pipeline Builder.'}</p>
          <button type="button" data-org-primary-btn="true" onClick={onClose} className="mt-4 min-h-11 rounded-xl bg-indigo-700 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-800">{t('common.close') || 'Close'}</button>
        </div>
      </div>
    );
  }

  return (
    <div ref={pipelineDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="pipeline-game-title" data-organizer-game="pipeline" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col${useReducedMotion() ? '' : ' animate-in motion-reduce:animate-none zoom-in-95'}` }>
      <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
      <div data-game-header="true" className="bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-700 p-4 text-white flex flex-wrap justify-between items-center gap-3 shadow-md z-30">
        <div>
          <h3 id="pipeline-game-title" className="font-bold text-xl flex items-center gap-2">
            <GitMerge size={24} aria-hidden="true"/> {t('games.pipeline.title') || 'Pipeline Builder'}
          </h3>
          {topicTitle && <p className="text-xs text-white/95 mt-0.5">{topicTitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div data-org-score="true" className="bg-slate-950/35 px-4 py-1 rounded-full font-bold text-yellow-100 border border-white/40">
            {t('common.score') || 'Score'}: {score}
          </div>
          <div data-org-score="true" className="text-xs text-white/95 bg-slate-950/25 px-3 py-1 rounded-full border border-white/30 font-bold">
            {connections.length}/{totalRequired} {_alloW2DT("games.ui.connections", "connections")}</div>
          <GameThemeToggle />
          <button
            ref={pipelineCloseRef}
             type="button"
            onClick={onClose}
            className="min-h-11 flex items-center gap-1 text-xs font-bold bg-slate-950/30 hover:bg-slate-950/45 px-3 py-1.5 rounded-full transition-colors border border-white/40 focus:ring-2 focus:ring-white"
          >
            <ArrowDown className="rotate-90" size={14} aria-hidden="true"/> {t('concept_map.venn.back_to_editor') || 'Back'}
          </button>
        </div>
      </div>

      <div data-org-canvas="true" className="flex-grow relative overflow-auto">
        <div data-org-dots="true" className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 pointer-events-none"></div>

        {isComplete && (
          <div role="presentation" className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div ref={pipelineWinRef} role="dialog" aria-modal="true" aria-labelledby="pipeline-victory-title" aria-describedby="pipeline-victory-description" data-org-subdialog="true"
              onKeyDown={event => {
                if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
                if (event.key !== 'Tab') return;
                const focusable = getGameDialogFocusable(event.currentTarget);
                if (!focusable.length) { event.preventDefault(); return; }
                const first = focusable[0], last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }} className={`relative z-10 bg-white p-8 rounded-3xl text-center shadow-2xl ${!useReducedMotion() ? 'animate-bounce motion-reduce:animate-none' : ''}`}>
              <h2 id="pipeline-victory-title" className="text-4xl font-black text-indigo-600 mb-2">{t('games.pipeline.complete_title') || 'Pipeline Complete!'}</h2>
              <p id="pipeline-victory-description" className="text-slate-600">{t('games.pipeline.victory_desc') || 'You built the entire process flow correctly!'}</p>
              <p className="text-2xl font-black text-amber-700 mt-2">{score} {_alloW2DT("games.ui.pts", "pts")}</p>
              <div className="flex gap-3 mt-4 justify-center">
                <button ref={pipelinePlayAgainRef} type="button" data-org-primary-btn="true" onClick={handleReset} className="min-h-11 px-6 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"><RefreshCw size={14} aria-hidden="true"/> {t('games.bucket_sort.play_again') || 'Play Again'}</button>
                <button type="button" onClick={onClose} className="min-h-11 px-6 py-2 bg-slate-200 text-slate-800 rounded-full font-bold hover:bg-slate-300 transition-colors focus:ring-2 focus:ring-indigo-500">{t('common.close') || 'Close'}</button>
              </div>
            </div>
            {!useReducedMotion() && <ConfettiExplosion />}
          </div>
        )}

        {connectingFrom && (
          <div data-org-accent-pill="true" className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-indigo-700 text-white px-5 py-2 rounded-full shadow-lg font-bold text-sm animate-in motion-reduce:animate-none fade-in slide-in-from-top-2 duration-300 flex items-center gap-2">
            <ArrowRight size={16} aria-hidden="true" className={!useReducedMotion() ? 'animate-pulse motion-reduce:animate-none' : ''}/> {_alloW2DT("games.ui.click_the_next_step_to_connect", "Click the NEXT step to connect")}</div>
        )}

        {keyboardSelectedId && (
          <div data-org-accent-pill="true" className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-purple-700 text-white px-5 py-2 rounded-full shadow-lg font-bold text-sm animate-in motion-reduce:animate-none fade-in slide-in-from-top-2 duration-300 flex items-center gap-2">
            <ArrowRight size={16} aria-hidden="true"/> {_alloW2DT("games.ui.press_enter_on_another_step_to", "Press Enter on another step to connect")}</div>
        )}

        <div ref={containerRef} className="relative p-6 min-h-full">
          {/* SVG arrows overlay */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{overflow: 'visible'}} aria-hidden="true">
            <defs>
              <marker id="pb-arw" viewBox="0 0 10 7" refX="9" refY="3.5" markerWidth="8" markerHeight="6" orient="auto-start-reverse">
                <polygon data-pb-marker="idle" points="0 0, 10 3.5, 0 7" fill="#4338ca"/>
              </marker>
              <marker id="pb-arw-ok" viewBox="0 0 10 7" refX="9" refY="3.5" markerWidth="8" markerHeight="6" orient="auto-start-reverse">
                <polygon data-pb-marker="ok" points="0 0, 10 3.5, 0 7" fill="#15803d"/>
              </marker>
              <marker id="pb-arw-err" viewBox="0 0 10 7" refX="9" refY="3.5" markerWidth="8" markerHeight="6" orient="auto-start-reverse">
                <polygon data-pb-marker="err" points="0 0, 10 3.5, 0 7" fill="#dc2626"/>
              </marker>
            </defs>
            {arrowCoords.map((arrow) => {
              const result = results && results.find(r => r.fromId === arrow.fromId && r.toId === arrow.toId);
              const color = result ? (result.correct ? '#15803d' : '#dc2626') : '#4338ca';
              const arrowState = result ? (result.correct ? 'ok' : 'err') : 'idle';
              const markerId = result ? (result.correct ? 'pb-arw-ok' : 'pb-arw-err') : 'pb-arw';
              const cpOffset = Math.min(Math.abs(arrow.x2 - arrow.x1), Math.abs(arrow.y2 - arrow.y1)) * 0.4 + 30;
              return (
                <path
                  key={`${arrow.fromId}-${arrow.toId}`}
                  data-pb-arrow={arrowState}
                  d={`M ${arrow.x1} ${arrow.y1} C ${arrow.x1 + cpOffset} ${arrow.y1}, ${arrow.x2 - cpOffset} ${arrow.y2}, ${arrow.x2} ${arrow.y2}`}
                  stroke={color}
                  strokeWidth={result ? 3.5 : 2.5}
                  strokeDasharray={result ? 'none' : '8 4'}
                  fill="none"
                  markerEnd={`url(#${markerId})`}
                  className={`transition-all duration-300 ${result?.correct === false ? 'animate-pulse motion-reduce:animate-none' : ''}`}
                />
              );
            })}
          </svg>

          {/* Node grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-[5] max-w-5xl mx-auto pt-8">
            {shuffledSteps.map((step) => {
              const isSource = connectingFrom === step.id;
              const isKbSelected = keyboardSelectedId === step.id;
              const connFrom = isConnectedFrom(step.id);
              const connTo = isConnectedTo(step.id);
              const connResult = getConnResult(step.id);
              const isCorrect = connResult?.correct === true;
              const isIncorrect = connResult?.correct === false;
              const outCount = getRequiredOutCount(step.originalIndex);
              const isBranching = outCount > 1;
              const currentOutCount = connections.filter(c => c.fromId === step.id).length;
              const nodeState = isComplete ? 'won' : (checked && isIncorrect) ? 'incorrect' : (checked && isCorrect) ? 'correct' : (isSource || isKbSelected) ? 'selected' : 'idle';

              const pos = nodePositions[step.id] || { x: 0, y: 0 };

              return (
                <div
                  key={step.id}
                  ref={el => { nodeRefs.current[step.id] = el; }}
                  onClick={() => handleNodeClick(step.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, step.id)}
                  role="button"
                  tabIndex={0}
                  data-org-card="true"
                  data-org-state={nodeState}
                  aria-label={_alloW2DT("games.ui.step", "Step: {v1}. {v2}", { v1: step.title, v2: isSource ? 'Selected. Click another step to connect.' : 'Click to connect.' })}
                  style={{ transform: `translate(${pos.x}px, ${pos.y}px)`, zIndex: dragRef.current.id === step.id ? 50 : 5 }}
                  className={`
                    relative p-5 rounded-2xl border-2 cursor-pointer transition-shadow duration-200 select-none min-h-[100px]
                    ${isSource || isKbSelected
                      ? 'border-indigo-500 bg-indigo-50 ring-4 ring-indigo-200 shadow-xl scale-[1.03]'
                      : 'border-slate-300 bg-white hover:border-indigo-400 hover:shadow-lg'
                    }
                    ${checked && isCorrect ? 'border-green-500 bg-green-50 ring-2 ring-green-200' : ''}
                    ${checked && isIncorrect ? 'border-red-500 bg-red-50 animate-pulse motion-reduce:animate-none' : ''}
                    ${isComplete ? 'border-green-400 bg-green-50/70' : ''}
                  `}
                >
                  {/* Drag grip handle */}
                  <div role="img"
                    data-pb-grip="true"
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => handleGripDown(e, step.id)}
                    onTouchStart={(e) => handleGripDown(e, step.id)}
                    className="absolute top-1 end-1 z-30 p-1 rounded-lg cursor-grab active:cursor-grabbing text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition-colors"
                    aria-label={t('games.pipeline.drag_reposition_aria') || 'Drag to reposition'}
                    title={t('games.pipeline.drag_reposition_aria') || 'Drag to reposition'}
                  >
                    <GripVertical size={14}/>
                  </div>

                  {/* Output port (right) */}
                  <div data-pb-port={isSource || connFrom ? 'active' : 'idle'} className={`absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-[3px] z-20 transition-all flex items-center justify-center
                    ${isSource ? 'bg-indigo-600 border-indigo-700 scale-125 shadow-lg shadow-indigo-300' : connFrom ? 'bg-indigo-600 border-indigo-700' : 'bg-white border-slate-400 hover:border-indigo-500 hover:bg-indigo-50'}
                  `}>
                    <ArrowRight size={12} aria-hidden="true" className={`${isSource || connFrom ? 'text-white' : 'text-slate-700'}`}/>
                  </div>

                  {/* Branching badge */}
                  {isBranching && (
                    <div data-pb-branch={currentOutCount >= outCount ? 'done' : 'pending'} className={`absolute -right-2 -top-2 z-30 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs font-black shadow-md border-2 border-white
                      ${currentOutCount >= outCount ? 'bg-green-700 text-white' : `bg-amber-400 text-amber-950 ${!useReducedMotion() ? 'animate-pulse motion-reduce:animate-none' : ''}`}
                    `}>
                      <GitMerge size={10} aria-hidden="true"/> {currentOutCount}/{outCount}
                    </div>
                  )}

                  {/* Input port (left) */}
                  <div data-pb-port={connTo ? 'connected' : (connectingFrom && connectingFrom !== step.id) ? 'target' : 'idle'} className={`absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-[3px] z-20 transition-all flex items-center justify-center
                    ${connectingFrom && connectingFrom !== step.id ? 'bg-purple-100 border-purple-600 scale-125 animate-pulse motion-reduce:animate-none shadow-lg shadow-purple-200' : connTo ? 'bg-purple-600 border-purple-700' : 'bg-white border-slate-400'}
                  `}>
                    {connTo && <div className="w-2.5 h-2.5 bg-white rounded-full"/>}
                  </div>

                  <h4 className="font-black text-slate-800 text-sm mb-2 pe-6 ps-2">{step.title}</h4>
                  {step.items?.length > 0 && (
                    <ul className="text-xs text-slate-700 space-y-1 ps-2">
                      {step.items.slice(0, 3).map((item, k) => (
                        <li key={k} className="flex items-start gap-1.5">
                          <span className="text-indigo-700 mt-0.5 shrink-0" aria-hidden="true">•</span>
                          <span>{typeof item === 'string' ? item : (item && typeof item === 'object' ? String(item.text || item.label || item.title || '') : String(item ?? ''))}</span>
                        </li>
                      ))}
                      {step.items.length > 3 && (
                        <li className="text-slate-700 italic ms-3">+{step.items.length - 3} {_alloW2DT("games.ui.more", "more")}</li>
                      )}
                    </ul>
                  )}

                  {/* Step number badge for completed pipeline */}
                  {isComplete && (
                    <div data-pb-step-num="true" className="absolute -top-3 -left-1 bg-green-700 text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center shadow-md border-2 border-white">
                      {step.originalIndex + 1}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div data-org-bank="true" className="bg-white border-t-2 border-slate-200 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-40">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <p className="text-sm text-slate-700 font-bold">
              {t('games.pipeline.instruction') || 'Click a step\'s'} <span className="inline-flex items-center gap-0.5 text-indigo-700"><ArrowRight size={12} aria-hidden="true"/> {_alloW2DT("games.ui.output", "output")}</span> {t('games.pipeline.then') || 'then click another step to connect them'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button"
              onClick={handleReset}
              className="min-h-11 flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-400"
            >
              <RefreshCw size={12} aria-hidden="true"/> {_alloW2DT("games.memory.reset", "Reset")}</button>
            {!isComplete && (
              <button type="button"
                data-org-primary-btn="true"
                onClick={handleCheck}
                disabled={connections.length === 0 || checked}
                className="min-h-11 flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-700 text-white px-6 py-2 rounded-full font-bold text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
              >
                <CheckCircle2 size={16} aria-hidden="true"/> {_alloW2DT("games.ui.check", "Check (")}{connections.length}/{totalRequired})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
// ── Crossword word preparation ────────────────────────────────────────────
// Pure, so the test suite can feed it real Arabic / Chinese / Vietnamese word
// lists without rendering anything. Was inline in the build effect, where the
// only way to observe it was to look at a grid.
//
// Each word carries `cells`: grapheme clusters, one per printed square. The
// old code indexed the term with word[i], which is a UTF-16 code unit, and
// filtered it through /[^A-ZA-y]/ (Latin-1 only), so every letter of Arabic,
// Chinese, Cyrillic, Greek, Hebrew, Hindi, Thai and of Vietnamese / Polish /
// Turkish was deleted before it reached the grid. The list then came out
// empty and the puzzle rendered as a blank page with no explanation.
var CROSSWORD_GRID_SIZE = 20;
var CROSSWORD_MAX_CELLS = 15;
// A keystroke counts as a letter if the whole key is exactly one printed
// character made only of letters and their combining marks. The old test was
// /^[a-zA-ZA-y]$/, which rejected every Arabic, Chinese, Cyrillic, Greek,
// Hebrew, Hindi, Thai and Vietnamese letter, so the grid could not be typed
// into even when it had been filled correctly.
var isCrosswordLetterKey = function(key) {
  if (typeof key !== 'string' || !key) return false;
  if (gameGraphemes(key).length !== 1) return false; // 'Enter', 'Shift', 'Process'
  return gameWordLetters(key).length > 0;
};
var gameGlossaryTranslationParts = function(trans) {
  if (!trans) return { term: '', definition: '', spoken: '', transliteration: '' };
  if (typeof trans === 'object' && !Array.isArray(trans)) {
    var tTerm = typeof trans.term === 'string' ? trans.term.trim() : (typeof trans.word === 'string' ? trans.word.trim() : '');
    var tDef = typeof trans.definition === 'string' ? trans.definition.trim()
      : (typeof trans.def === 'string' ? trans.def.trim()
        : (typeof trans.meaning === 'string' ? trans.meaning.trim() : ''));
    var tLit = typeof trans.transliteration === 'string' ? trans.transliteration.trim()
      : (typeof trans.romanization === 'string' ? trans.romanization.trim() : '');
    if (tTerm || tDef) {
      return { term: tTerm, definition: tDef, spoken: [tTerm, tDef].filter(Boolean).join(': '), transliteration: tLit };
    }
    var rawObj = typeof trans.text === 'string' ? trans.text.trim()
      : (typeof trans.translation === 'string' ? trans.translation.trim() : '');
    if (!rawObj) return { term: '', definition: '', spoken: '', transliteration: tLit };
    trans = rawObj;
  }
  if (typeof trans !== 'string') return { term: '', definition: '', spoken: '', transliteration: '' };
  var trimmed = trans.trim();
  if (!trimmed) return { term: '', definition: '', spoken: '', transliteration: '' };
  var splitIdx = trimmed.search(/[:：]/);
  if (splitIdx !== -1) {
    return {
      term: trimmed.substring(0, splitIdx).trim(),
      definition: trimmed.substring(splitIdx + 1).trim(),
      spoken: trimmed,
      transliteration: ''
    };
  }
  return {
    term: gameGraphemes(trimmed).length < 20 ? trimmed : '',
    definition: gameGraphemes(trimmed).length < 20 ? '' : trimmed,
    spoken: trimmed,
    transliteration: ''
  };
};
var buildCrosswordWords = function(data, crosswordLang, baseLang) {
  var out = { words: [], script: 'unknown', isRtl: false, considered: 0, skippedNoTranslation: 0, skippedLength: 0 };
  if (!Array.isArray(data) || data.length === 0) return out;
  var resolvedBase = baseLang || 'English';
  var picked = [];
  for (var i = 0; i < data.length; i++) {
    var item = data[i];
    if (!item) continue;
    var term = item.term;
    var def = item.def;
    var enClue = typeof item.def === 'string' ? item.def.trim() : '';
    var enTerm = typeof item.term === 'string' ? item.term.trim() : '';
    var nativeClue = '';
    var transliteration = '';
    if (crosswordLang && !gameSameLanguage(crosswordLang, resolvedBase)) {
      var trans = item.translations ? item.translations[crosswordLang] : null;
      var parsed = gameGlossaryTranslationParts(trans);
      if (!parsed.term) { out.skippedNoTranslation++; continue; }
      term = parsed.term;
      nativeClue = parsed.definition || '';
      transliteration = parsed.transliteration || '';
      if (parsed.definition) def = parsed.definition;
    }
    if (!term) continue;
    picked.push({ term: String(term), def: def || '', enClue: enClue, nativeClue: nativeClue, transliteration: transliteration, enTerm: enTerm });
  }
  out.considered = picked.length;
  if (picked.length === 0) return out;
  var script = gameScriptOf(picked.map(function(p) { return p.term; }).join(' '));
  var minCells = gameMinGridLength(script);
  for (var p = 0; p < picked.length; p++) {
    var cells = gameGraphemes(gameNormalizeGridLetters(picked[p].term, script));
    // Bilingual glossaries often append an explanatory gloss like "Al-Kimiya (Chemistry)"
    // or "Tuanyuan (Family Reunion)". Only when the full string exceeds the grid cap,
    // fall back to the core headword before the parenthetical so the term stays playable.
    if (cells.length > CROSSWORD_MAX_CELLS && /\([^)]*\)/.test(picked[p].term)) {
      var headword = picked[p].term.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
      var headCells = headword ? gameGraphemes(gameNormalizeGridLetters(headword, script)) : [];
      if (headCells.length >= minCells && headCells.length <= CROSSWORD_MAX_CELLS) {
        cells = headCells;
      }
    }
    if (cells.length > CROSSWORD_MAX_CELLS && /\s*(?:&|\/|—|–)\s*/.test(picked[p].term)) {
      var primaryPart = picked[p].term.split(/\s*(?:&|\/|—|–)\s*/)[0].trim();
      var primaryCells = primaryPart ? gameGraphemes(gameNormalizeGridLetters(primaryPart, script)) : [];
      if (primaryCells.length >= minCells && primaryCells.length <= CROSSWORD_MAX_CELLS) {
        cells = primaryCells;
      }
    }
    if (cells.length < minCells || cells.length > CROSSWORD_MAX_CELLS) { out.skippedLength++; continue; }
    out.words.push({
      cells: cells,
      word: cells.join(''),
      clue: picked[p].def,
      enClue: picked[p].enClue,
      nativeClue: picked[p].nativeClue,
      transliteration: picked[p].transliteration,
      enTerm: picked[p].enTerm,
      original: picked[p].term
    });
  }
  out.words.sort(function(a, b) { return b.cells.length - a.cells.length; });
  out.script = script;
  out.isRtl = gameScriptIsRtl(script);
  return out;
};

const CrosswordGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, isTeacherMode = false, baseLanguage }) => {
  const { t, appliedUiLanguage, currentUiLanguage } = useContext(LanguageContext) || { t: k => k };
  const uiLang = appliedUiLanguage || currentUiLanguage || '';
  const baseLang = useMemo(() => gameResolveBaseLanguage(data, baseLanguage), [data, baseLanguage]);
  const reducedMotion = useReducedMotion();
  const [grid, setGrid] = useState([]);
  const [clues, setClues] = useState({ across: [], down: [] });
  const [userState, setUserState] = useState({});
  const [selectedCell, setSelectedCell] = useState(null);
  const [direction, setDirection] = useState('across');
  const [isWon, setIsWon] = useState(false);
  const [wasRevealed, setWasRevealed] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [score, setScore] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const availableLangs = React.useMemo(() => {
    const langs = new Set();
    if (Array.isArray(data)) {
        data.forEach(item => {
            if (item && item.translations) {
                Object.keys(item.translations).forEach(k => {
                    if (!gameSameLanguage(k, baseLang)) langs.add(k);
                });
            }
        });
    }
    return Array.from(langs);
  }, [data, baseLang]);
  const uiMatchedLang = useMemo(() => gameMatchUiLanguage(availableLangs, baseLang, uiLang), [availableLangs, baseLang, uiLang]);
  const userPickedLangRef = useRef(false);
  const [crosswordLang, setCrosswordLang] = useState(() => uiMatchedLang || baseLang);
  const activeCrosswordLang = (!gameSameLanguage(crosswordLang, baseLang) && availableLangs.includes(crosswordLang)) ? crosswordLang : baseLang;
  const isTargetCrosswordLang = !gameSameLanguage(activeCrosswordLang, baseLang);
  useEffect(() => {
    if (!gameSameLanguage(crosswordLang, baseLang) && !availableLangs.includes(crosswordLang)) setCrosswordLang(uiMatchedLang || baseLang);
    else if (!userPickedLangRef.current && uiMatchedLang && gameSameLanguage(crosswordLang, baseLang)) setCrosswordLang(uiMatchedLang);
  }, [crosswordLang, availableLangs, baseLang, uiMatchedLang]);
  const [clueLangMode, setClueLangMode] = useState('english');
  const [showClueTransliteration, setShowClueTransliteration] = useState(false);
  const [showClueVowelMarks, setShowClueVowelMarks] = useState(true);
  // Script of the word list currently laid out, plus how many of the terms
  // actually made it onto the grid. Drives grid direction and the empty state.
  const [layout, setLayout] = useState({ script: 'unknown', isRtl: false, considered: 0, placed: 0 });
  const crosswordDialogRef = useRef(null);
  const crosswordCloseRef = useRef(null);
  const crosswordGridRef = useRef(null);
  const crosswordTouchInputRef = useRef(null);
  const hintedCellsRef = useRef(new Set());
  useGameDialogFocus(crosswordDialogRef, crosswordCloseRef, onClose);
  useEffect(() => {
    setGrid([]); setClues({ across: [], down: [] }); setUserState({});
    setIsWon(false); setWasRevealed(false); setShowErrors(false); setScore(0);
    setHintsUsed(0); hintedCellsRef.current = new Set(); setSelectedCell(null); setDirection('across');
    const prepared = buildCrosswordWords(data, activeCrosswordLang, baseLang);
    const words = prepared.words;
    setLayout({ script: prepared.script, isRtl: prepared.isRtl, considered: prepared.considered, placed: 0 });
    if (words.length === 0) {
        setGrid([]);
        setClues({ across: [], down: [] });
        setAnnouncement(t('games.crossword.empty_body') || 'No terms can be laid out on a crossword grid.');
        return;
    }
    const gridSize = CROSSWORD_GRID_SIZE;
    const tempGrid = Array(gridSize).fill(null).map(() => Array(gridSize).fill(null));
    const placedWords = [];
    // `cells` is a grapheme array. Everything below indexes cells, never the
    // string, so a combining mark can never be split across two squares.
    const canPlace = (cells, row, col, dir) => {
      if (dir === 'across') {
        if (col + cells.length > gridSize) return false;
        if (col > 0 && tempGrid[row][col-1] !== null) return false;
        if (col + cells.length < gridSize && tempGrid[row][col+cells.length] !== null) return false;
        for (let i = 0; i < cells.length; i++) {
          const cell = tempGrid[row][col+i];
          if (cell !== null && cell.char !== cells[i]) return false;
          if (cell === null) {
            if (row > 0 && tempGrid[row-1][col+i] !== null) return false;
            if (row < gridSize-1 && tempGrid[row+1][col+i] !== null) return false;
          }
        }
      } else {
        if (row + cells.length > gridSize) return false;
        if (row > 0 && tempGrid[row-1][col] !== null) return false;
        if (row + cells.length < gridSize && tempGrid[row+cells.length][col] !== null) return false;
        for (let i = 0; i < cells.length; i++) {
          const cell = tempGrid[row+i][col];
          if (cell !== null && cell.char !== cells[i]) return false;
          if (cell === null) {
             if (col > 0 && tempGrid[row+i][col-1] !== null) return false;
             if (col < gridSize-1 && tempGrid[row+i][col+1] !== null) return false;
          }
        }
      }
      return true;
    };
    const place = (wordObj, row, col, dir) => {
      const cells = wordObj.cells;
      for (let i = 0; i < cells.length; i++) {
        const r = dir === 'across' ? row : row + i;
        const c = dir === 'across' ? col + i : col;
        if (!tempGrid[r][c]) tempGrid[r][c] = { char: cells[i], startOf: [] };
      }
      if (tempGrid[row][col]) {
          tempGrid[row][col].startOf.push({ ...wordObj, dir, number: 0 });
      }
      placedWords.push({ ...wordObj, row, col, dir });
    };
    const center = Math.floor(gridSize / 2);
    const firstWord = words[0];
    const startCol = center - Math.floor(firstWord.cells.length / 2);
    place(firstWord, center, startCol, 'across');
    for (let i = 1; i < words.length; i++) {
      const current = words[i];
      let placed = false;
      const targets = fisherYatesShuffle(placedWords);
      for (const target of targets) {
        if (placed) break;
        for (let j = 0; j < current.cells.length; j++) {
          if (placed) break;
          const char = current.cells[j];
          for (let k = 0; k < target.cells.length; k++) {
             if (target.cells[k] === char) {
               const r = target.dir === 'across' ? target.row : target.row + k;
               const c = target.dir === 'across' ? target.col + k : target.col;
               const newDir = target.dir === 'across' ? 'down' : 'across';
               const newRow = newDir === 'across' ? r : r - j;
               const newCol = newDir === 'across' ? c - j : c;
               if (newRow >= 0 && newCol >= 0 && canPlace(current.cells, newRow, newCol, newDir)) {
                 place(current, newRow, newCol, newDir);
                 placed = true;
                 break;
               }
             }
          }
        }
      }
    }
    let clueCounter = 1;
    const newClues = { across: [], down: [] };
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const cell = tempGrid[r][c];
        if (cell && cell.startOf && cell.startOf.length > 0) {
           cell.number = clueCounter++;
           cell.startOf.forEach(w => {
              newClues[w.dir].push({
                number: cell.number,
                clue: w.clue,
                enClue: w.enClue || '',
                nativeClue: w.nativeClue || '',
                transliteration: w.transliteration || '',
                enTerm: w.enTerm || '',
                word: w.word,
                cells: w.cells,
                original: w.original,
                row: r,
                col: c
              });
           });
        }
      }
    }
    const occupied = [];
    tempGrid.forEach((row, r) => row.forEach((cell, c) => { if (cell) occupied.push({ r, c }); }));
    const minRow = Math.min(...occupied.map(cell => cell.r));
    const maxRow = Math.max(...occupied.map(cell => cell.r));
    const minCol = Math.min(...occupied.map(cell => cell.c));
    const maxCol = Math.max(...occupied.map(cell => cell.c));
    const compactGrid = tempGrid.slice(minRow, maxRow + 1).map(row => row.slice(minCol, maxCol + 1));
    for (const direction of ['across', 'down']) newClues[direction] = newClues[direction].map(clue => ({ ...clue, row: clue.row - minRow, col: clue.col - minCol }));
    setGrid(compactGrid);
    setClues(newClues);
    setLayout({ script: prepared.script, isRtl: prepared.isRtl, considered: prepared.considered, placed: placedWords.length });
    setUserState({});
    setIsWon(false);
    setWasRevealed(false);
    setShowErrors(false);
    setScore(0);
    setHintsUsed(0);
    const firstClue = newClues.across[0] || newClues.down[0] || null;
    if (firstClue) {
      setSelectedCell({ r: firstClue.row, c: firstClue.col });
      setDirection(newClues.across[0] ? 'across' : 'down');
    } else {
      let firstCell = null;
      for (let rr = 0; rr < compactGrid.length && !firstCell; rr += 1) {
        for (let cc = 0; cc < (compactGrid[rr] || []).length; cc += 1) {
          if (compactGrid[rr][cc]) { firstCell = { r: rr, c: cc }; break; }
        }
      }
      setSelectedCell(firstCell);
    }
    setAnnouncement(t('games.crossword.announce_started'));
  }, [data, activeCrosswordLang, baseLang]);
  useEffect(() => {
    if (selectedCell) crosswordGridRef.current?.querySelector('#crossword-cell-' + selectedCell.r + '-' + selectedCell.c)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [selectedCell]);
  const handleCellClick = (r, c) => {
    if (!grid[r][c]) return;
    crosswordTouchInputRef.current?.focus();
    if (selectedCell?.r === r && selectedCell?.c === c) {
      const newDir = direction === 'across' ? 'down' : 'across';
      // Only switch to a direction that has a word through this cell.
      const runsNewDir = newDir === 'down' ? Boolean(grid[r - 1]?.[c] || grid[r + 1]?.[c]) : Boolean(grid[r][c - 1] || grid[r][c + 1]);
      if (!runsNewDir) return;
      setDirection(newDir);
      setAnnouncement(t('games.crossword.direction_toggle', { dir: newDir }));
    } else {
      setSelectedCell({ r, c });
      setAnnouncement(t('games.crossword.selected_cell', { r: r + 1, c: c + 1 }));
    }
  };
  const handleKeyDown = (e) => {
    if (!selectedCell || isWon || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace' || e.key.startsWith('Arrow') || isCrosswordLetterKey(e.key)) e.preventDefault();
    const { r, c } = selectedCell;
    if (e.key === 'Backspace') {
       const newKey = `${r}-${c}`;
       setUserState(prev => {
         const next = { ...prev };
         delete next[newKey];
         return next;
       });
       setAnnouncement(t('games.crossword.announce_deleted'));
       if (direction === 'across') {
           let prevC = c - 1;
           while (prevC >= 0 && !grid[r][prevC]) prevC--;
           if (prevC >= 0 && grid[r][prevC]) setSelectedCell({ r, c: prevC });
       } else {
           let prevR = r - 1;
           while (prevR >= 0 && !grid[prevR][c]) prevR--;
           if (prevR >= 0 && grid[prevR][c]) setSelectedCell({ r: prevR, c });
       }
    } else if (isCrosswordLetterKey(e.key)) {
       // gameNormalizeGridLetters applies the same folding the grid was built
       // with, so a typed alef-with-hamza matches a plain alef square and a
       // typed lowercase letter matches its uppercase square.
       const char = gameNormalizeGridLetters(e.key, layout.script);
       if (!char) return;
       setUserState(prev => ({ ...prev, [`${r}-${c}`]: char }));
       setAnnouncement(t('games.crossword.announce_typed', { char }));
       if (direction === 'across') {
         let nextC = c + 1;
         while (nextC < grid[r].length && !grid[r][nextC]) nextC++;
         if (nextC < grid[r].length && grid[r][nextC]) setSelectedCell({ r, c: nextC });
       } else {
         let nextR = r + 1;
         while (nextR < grid.length && !grid[nextR][c]) nextR++;
         if (nextR < grid.length && grid[nextR][c]) setSelectedCell({ r: nextR, c });
       }
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
       // In an RTL grid, column 0 paints on the right, so the physical arrow
       // the student pressed has to be mapped to the logical column step.
       const forward = layout.isRtl ? (e.key === 'ArrowLeft') : (e.key === 'ArrowRight');
       if (forward) {
           let nextC = c + 1;
           while (nextC < grid[r].length && !grid[r][nextC]) nextC++;
           if (nextC < grid[r].length && grid[r][nextC]) {
               setSelectedCell({ r, c: nextC });
               setAnnouncement(t('games.crossword.selected_cell', { r: r + 1, c: nextC + 1 }));
           }
       } else {
           let prevC = c - 1;
           while (prevC >= 0 && !grid[r][prevC]) prevC--;
           if (prevC >= 0 && grid[r][prevC]) {
               setSelectedCell({ r, c: prevC });
               setAnnouncement(t('games.crossword.selected_cell', { r: r + 1, c: prevC + 1 }));
           }
       }
    } else if (e.key === 'ArrowDown') {
       let nextR = r + 1;
       while (nextR < grid.length && !grid[nextR][c]) nextR++;
       if (nextR < grid.length && grid[nextR][c]) {
           setSelectedCell({ r: nextR, c });
           setAnnouncement(t('games.crossword.selected_cell', { r: nextR + 1, c: c + 1 }));
       }
    } else if (e.key === 'ArrowUp') {
       let prevR = r - 1;
       while (prevR >= 0 && !grid[prevR][c]) prevR--;
       if (prevR >= 0 && grid[prevR][c]) {
           setSelectedCell({ r: prevR, c });
           setAnnouncement(t('games.crossword.selected_cell', { r: prevR + 1, c: c + 1 }));
       }
    } else if (e.key === 'Enter' || e.key === ' ') {
       e.preventDefault();
       const newDir = direction === 'across' ? 'down' : 'across';
       setDirection(newDir);
       setAnnouncement(t('games.crossword.announce_direction_toggle', { dir: newDir }));
    }
  };
  const handleTouchInputChange = (e) => {
    // Grapheme clusters, so a composed CJK character from an IME or a Hindi
    // consonant plus matra arrives as one entry instead of two.
    if (e.nativeEvent?.isComposing) return;
    const chars = gameGraphemes(e.currentTarget.value || '');
    const char = chars.reverse().find(value => isCrosswordLetterKey(value));
    e.currentTarget.value = '';
    if (char) handleKeyDown({ key: char, preventDefault: () => {} });
  };
  const handleTouchInputKeyDown = (e) => {
    if (e.key === 'Backspace' || e.key.startsWith('Arrow') || e.key === 'Enter' || e.key === ' ') handleKeyDown(e);
  };
  const checkPuzzle = () => {
    if (isWon || wasRevealed) return;
    if (!grid.some(row => row.some(Boolean))) return;
    setShowErrors(true);
    let correct = true;
    let incorrectCount = 0;
    let currentScore = 0;
    let totalCells = 0;
    const hintedSet = hintedCellsRef.current;
    for(let r=0; r<grid.length; r++) {
      for(let c=0; c<grid[r].length; c++) {
         if (grid[r][c]) {
            totalCells += 1;
            const cellKey = `${r}-${c}`;
            if (userState[cellKey] === grid[r][c].char) {
               if (!hintedSet.has(cellKey)) currentScore += 2;
            } else {
               correct = false;
               incorrectCount += 1;
            }
         }
      }
    }
    const hintedCount = hintedSet.size;
    const allHinted = totalCells > 0 && hintedCount >= totalCells;
    const heavyHints = totalCells > 0 && hintedCount >= Math.ceil(totalCells * 0.5);
    currentScore = allHinted ? 0 : Math.max(0, currentScore - hintsUsed);
    if (correct) {
        setIsWon(true);
        if (allHinted) setWasRevealed(true);
        setAnnouncement(t('games.crossword.announce_complete'));
        if (!heavyHints) currentScore += 100;
        if (playSound) playSound('correct');
        if (onScoreUpdate && currentScore > 0) onScoreUpdate(currentScore, "Crossword Challenge Complete");
        if (onGameComplete) {
            onGameComplete('crossword', {
                score: currentScore,
                wordsSolved: clues.across.length + clues.down.length,
                totalWords: clues.across.length + clues.down.length,
                hintsUsed,
                wasRevealed: allHinted
            });
        }
    } else {
        setAnnouncement(t('games.crossword.announce_incorrect_count', { count: incorrectCount, squareLabel: incorrectCount === 1 ? 'square' : 'squares' }) || `${incorrectCount} square${incorrectCount === 1 ? '' : 's'} need attention.`);
        if (playSound) playSound('incorrect');
    }
    setScore(currentScore);
  };
  const revealPuzzle = () => {
     if (isWon || !grid.some(row => row.some(Boolean))) return;
     const autoFill = {};
     for(let r=0; r<grid.length; r++) {
      for(let c=0; c<grid[r].length; c++) {
         if (grid[r][c]) {
            autoFill[`${r}-${c}`] = grid[r][c].char;
         }
      }
    }
    setUserState(autoFill);
    setWasRevealed(true);
    setIsWon(true);
    setScore(0);
    setAnnouncement(t('games.crossword.announce_revealed') || 'Puzzle revealed. Score set to zero.');
  };
  const allCrosswordClues = [...clues.across, ...clues.down];
  const hasBilingualClues = isTargetCrosswordLang && allCrosswordClues.some(c => c.enClue && c.nativeClue);
  const hasClueTransliterations = isTargetCrosswordLang && allCrosswordClues.some(c => c.transliteration);
  const hasNativeClueVowels = isTargetCrosswordLang && clueLangMode === 'native' && allCrosswordClues.some(c => matchingHasVowelMarks(c.nativeClue));
  const getClueView = (clue) => {
    const useNative = isTargetCrosswordLang && clueLangMode === 'native' && !!clue.nativeClue;
    const rawText = useNative ? clue.nativeClue : ((isTargetCrosswordLang && clue.enClue) ? clue.enClue : clue.clue);
    const displayText = (useNative && !showClueVowelMarks) ? matchingStripVowelMarks(rawText) : rawText;
    return {
      useNative,
      rawText,
      displayText,
      isRtl: gameScriptIsRtl(gameScriptOf(displayText)),
      speechLang: useNative ? activeCrosswordLang : (baseLang !== 'English' ? baseLang : '')
    };
  };
  const selectCrosswordClue = (clue, clueDirection) => {
    setSelectedCell({ r: clue.row, c: clue.col });
    setDirection(clueDirection);
    const clueView = getClueView(clue);
    setAnnouncement(`${clueDirection === 'across' ? t('games.crossword.across') : t('games.crossword.down')} ${clue.number}: ${clueView.displayText}`);
    crosswordGridRef.current?.focus();
  };
  const revealHint = () => {
    const emptyCells = [];
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] && userState[`${r}-${c}`] !== grid[r][c].char) {
          emptyCells.push({ r, c, char: grid[r][c].char });
        }
      }
    }
    if (emptyCells.length === 0) return;
    const pick = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    hintedCellsRef.current.add(`${pick.r}-${pick.c}`);
    setUserState(prev => ({ ...prev, [`${pick.r}-${pick.c}`]: pick.char }));
    setSelectedCell({ r: pick.r, c: pick.c });
    setHintsUsed(h => h + 1);
    setScore(s => Math.max(0, s - 1));
    setAnnouncement(`Hint: revealed letter ${pick.char}`);
    if (playSound) playSound('click');
  };
  // Same mechanism as the Matching worksheet and Bingo cards: printGlossarySheet
  // copies this modal, with `no-print` on the chrome and `print:` variants on
  // the sheet, into its own window (Canvas ignores window.print() on the app).
  // `showAnswerKey` adds the solution page for one print and is cleared after,
  // so the on-screen puzzle is never spoiled. The key is added only for a
  // teacher who asks for it: student copies used to carry it, and students had
  // the same Print button.
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const printCrossword = (withAnswerKey) => {
    const labels = glossarySheetPrintLabels(t, t('games.crossword_title') || 'Crossword');
    if (withAnswerKey !== true || !isTeacherMode) { printGlossarySheet(crosswordDialogRef.current, labels); return; }
    setShowAnswerKey(true);
    // Let React paint the answer-key page before the sheet is copied;
    // requestAnimationFrame fires after commit.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      try { printGlossarySheet(crosswordDialogRef.current, labels); } finally { setShowAnswerKey(false); }
    }));
  };
  return (
    <div ref={crosswordDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="crossword-game-title" className="allo-glossary-print-dialog glossary-crossword-dialog fixed inset-0 z-[260] bg-white flex flex-col motion-safe:animate-in motion-reduce:animate-none motion-safe:fade-in motion-safe:duration-300" data-help-key="crossword_game_container">
      <GlossaryPrintStyles />
      <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
      {/* no-print: W2 rendered this under emulateMedia('print') and the indigo
          bar, with the theme toggle and the close button in it, landed at the
          top of every printed worksheet. The twelve other no-print marks in
          this modal were all correct; this was the one that was missed. */}
      <div data-game-header="true" className="bg-indigo-600 p-4 text-white flex flex-wrap justify-between items-center gap-3 shadow-md shrink-0 no-print">
         <h2 id="crossword-game-title" className="text-xl font-bold flex items-center gap-2"><Gamepad2 aria-hidden="true" /> {t('games.crossword_title')}</h2>
         <div className="flex flex-wrap items-center gap-3">
             {isWon && (
                 <div className="bg-indigo-800 px-4 py-1 rounded-full text-yellow-300 text-sm font-bold border border-indigo-500 animate-in motion-reduce:animate-none zoom-in">
                     {t('common.score')}: {score}
                 </div>
             )}
             {!isWon && score > 0 && (
                 <div className="text-indigo-200 text-xs font-medium">
                     {t('games.crossword.current_score', { score })}
                 </div>
             )}
             {availableLangs.length > 0 && (
                <select aria-label={t('common.selection')}
                    value={activeCrosswordLang}
                    onChange={(e) => { userPickedLangRef.current = true; setCrosswordLang(e.target.value); }}
                    className="min-h-11 text-xs font-bold text-indigo-700 bg-white border border-indigo-200 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-700 cursor-pointer shadow-sm"
                >
                    <option value={baseLang}>{gameLanguageLabel(t, baseLang)}</option>
                    {availableLangs.map(lang => (
                        <option key={lang} value={lang}>{gameLanguageLabel(t, lang)}</option>
                    ))}
                </select>
             )}
             <GameThemeToggle showReadingSettings={false} />
             <GameReadingSettingsButton className="text-white hover:bg-indigo-600 focus-visible:ring-white focus-visible:ring-offset-indigo-700" />
             <button ref={crosswordCloseRef} type="button" data-help-key="crossword_close_btn" onClick={onClose} className="min-w-11 min-h-11 hover:bg-indigo-500 p-2 rounded-full focus:ring-2 focus:ring-offset-2 focus:ring-white focus:ring-offset-indigo-700 transition-colors" aria-label={t('games.crossword.close_puzzle_aria')}><X size={24} aria-hidden="true" /></button>
         </div>
      </div>
      <div className="flex-grow overflow-hidden flex flex-col md:flex-row">
         <div className="flex-grow p-4 overflow-auto bg-slate-100 flex flex-col items-center gap-3 relative print:bg-white print:overflow-visible print:p-0">
            {isWon && !wasRevealed && !reducedMotion && <ConfettiExplosion />}
            {/* Print header, same shape the Matching worksheet uses. */}
            <div className="hidden print:block w-full mb-6 text-center">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">{t('games.crossword_title')}</h2>
              <div className="flex justify-between text-sm border-b-2 border-slate-800 pb-2 mb-2">
                <span>{t('matching.print_name')}: _______________________</span>
                <span>{t('matching.print_date')}: _______________________</span>
              </div>
            </div>
            {grid.length === 0 ? (
              <div role="status" className="max-w-md rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900 no-print">
                <p className="font-bold">{t('games.crossword.empty_title') || 'This word list cannot be laid out on a crossword grid.'}</p>
                <p className="mt-1 text-sm">
                  {t('games.crossword.empty_body') || 'A crossword needs terms of at least three letters that share letters with each other. Try Matching, Memory, or Bingo, which work with any word list.'}
                </p>
              </div>
            ) : null}
            <label className="no-print inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-indigo-900 shadow-sm">
              <span>{t('games.crossword.selected_square_label') || 'Selected square'}</span>
              <input ref={crosswordTouchInputRef} type="text" inputMode="text" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={4} readOnly={isWon} aria-disabled={!selectedCell || isWon} onChange={handleTouchInputChange} onCompositionEnd={handleTouchInputChange} onKeyDown={handleTouchInputKeyDown} aria-label={t('games.crossword.selected_square_aria') || 'Enter a letter for the selected crossword square'} className="h-11 w-14 rounded-lg border-2 border-indigo-300 bg-white text-center text-xl font-black text-indigo-900 focus:ring-2 focus:ring-indigo-500" />
            </label>
            {/* One quiet note per RTL puzzle. Arabic and Hebrew crosswords are
                printed with one isolated letter per square and filled right to
                left, which is the convention, but an isolated Arabic letter is
                not the shape it takes inside a joined word. Say so once rather
                than let a student think the rendering is broken. */}
            {layout.isRtl && grid.length > 0 && (
              <p className="no-print max-w-md text-center text-xs font-medium text-slate-700">
                {t('games.crossword.rtl_note') || 'This puzzle reads right to left. Each square holds one letter on its own, so letters are not joined the way they are inside a written word.'}
              </p>
            )}
            <div className="max-w-full overflow-x-auto shrink-0 p-1 print:overflow-visible">
            <div
              ref={crosswordGridRef}
              tabIndex={0}
              role="grid"
              dir={layout.isRtl ? 'rtl' : 'ltr'}
              aria-label={t('games.crossword.grid_capture_aria')}
              aria-rowcount={grid.length}
              aria-colcount={grid[0]?.length || 0}
              aria-activedescendant={selectedCell ? `crossword-cell-${selectedCell.r}-${selectedCell.c}` : undefined}
              onKeyDown={handleKeyDown}
              className="grid gap-px bg-slate-300 border-2 border-slate-400 p-1 shadow-xl focus:ring-4 focus:ring-indigo-500 focus:ring-offset-2 print:shadow-none"
              style={{
                 '--crossword-columns': grid[0]?.length || 1,
                 gridTemplateColumns: `repeat(${grid[0]?.length || 0}, max-content)`,
                 width: 'fit-content',
              }}
              data-help-key="crossword_grid"
            >
               {grid.map((row, r) => (
                  <div key={`crossword-row-${r}`} role="row" className="contents">
                  {row.map((cell, c) => {
                     if (!cell) return <div key={`${r}-${c}`} role="gridcell" aria-disabled="true" aria-rowindex={r + 1} aria-colindex={c + 1} aria-label={t('games.crossword.blocked_square') || 'Blocked square'} className="w-8 h-8 sm:w-10 sm:h-10 bg-transparent"></div>;
                     const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                     const isActiveWord = selectedCell && (
                        (direction === 'across' && selectedCell.r === r) ||
                        (direction === 'down' && selectedCell.c === c)
                     );
                     const userChar = userState[`${r}-${c}`];
                     const isError = showErrors && userChar && userChar !== cell.char;
                     const isCorrect = isWon || (showErrors && userChar === cell.char);
                     const cwState = isError ? 'error' : isSelected ? 'selected' : isCorrect ? 'correct' : isActiveWord ? 'active-word' : 'idle';
                     return (
                        <div
                          key={`${r}-${c}`}
                          id={`crossword-cell-${r}-${c}`}
                          data-cw-cell="true"
                          data-cw-state={cwState}
                          onClick={() => handleCellClick(r, c)}
                          className={`
                             w-8 h-8 sm:w-10 sm:h-10 bg-white relative flex items-center justify-center text-lg font-bold cursor-pointer select-none
                             ring-1 ring-slate-300 ring-inset
                             print:bg-white print:text-black print:ring-slate-500
                             ${isSelected ? 'bg-yellow-200 ring-2 ring-yellow-400 z-10' : isActiveWord ? 'bg-yellow-50' : ''}
                             ${isError ? 'text-red-700 bg-red-50' : isCorrect ? 'text-green-600' : 'text-slate-800'}
                          `}
                          role="gridcell"
                          aria-rowindex={r + 1}
                          aria-colindex={c + 1}
                          aria-selected={isSelected}
                          aria-label={_alloW2DT("games.ui.row_column", "Row {v1} Column {v2} {v3} {v4}", { v1: r+1, v2: c+1, v3: cell.number ? 'Clue ' + cell.number : '', v4: userChar ? 'Value ' + userChar : 'Empty' })}
                        >
                           {cell.number && <span className="absolute top-0.5 start-0.5 text-[0.6875rem] sm:text-[0.6875rem] leading-none text-slate-600 font-normal print:text-slate-700">{cell.number}</span>}
                           {userChar && <span key={userChar} className="crossword-entered-letter inline-block animate-in motion-reduce:animate-none zoom-in duration-200">{userChar}</span>}
                        </div>
                     );
                  })}
                  </div>
               ))}
            </div>
            </div>
         </div>
         <div className="w-full md:w-1/3 bg-white border-s border-slate-200 flex flex-col h-1/2 md:h-full print:w-full print:h-auto print:border-0 print:break-inside-avoid" data-help-key="crossword_clues_list">
             <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 print:hidden">
                 <div className="text-sm font-bold text-slate-600">
                    <div>{clues.across.length + clues.down.length} {t('games.crossword.clues')}</div>
                    {layout.placed > 0 && layout.considered > layout.placed && (
                      <div className="mt-0.5 text-xs font-medium text-slate-600">
                        {t('games.crossword.placed_count', { placed: layout.placed, total: layout.considered })
                          || (layout.placed + ' of ' + layout.considered + ' terms fit this grid')}
                      </div>
                    )}
                 </div>
                 <div className="flex flex-wrap gap-2" data-help-key="crossword_controls">
                     <button type="button" onClick={() => printCrossword(false)} className="min-h-11 px-3 py-2 bg-slate-100 text-slate-700 rounded text-xs font-bold hover:bg-slate-200 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center gap-1" aria-label={t('glossary.print_puzzle') || 'Print puzzle'}><Printer size={12} aria-hidden="true"/> {t('glossary.print_puzzle') || 'Print'}</button>
                     {isTeacherMode && <button type="button" data-crossword-print-key="true" onClick={() => printCrossword(true)} className="min-h-11 px-3 py-2 bg-slate-100 text-slate-700 rounded text-xs font-bold hover:bg-slate-200 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center gap-1" aria-label={(t('common.print') || 'Print') + ': ' + (t('glossary.print_answer_key') || 'Answer key')}><Printer size={12} aria-hidden="true"/> {t('glossary.print_answer_key') || 'Answer key'}</button>}
                     {!isWon && <><button type="button" onClick={revealHint} className="min-h-11 px-3 py-2 bg-amber-100 text-amber-800 rounded text-xs font-bold hover:bg-amber-200 focus:ring-2 focus:ring-amber-600 focus:ring-offset-2 flex items-center gap-1" aria-label={t('games.crossword.reveal_letter_hint_aria') || 'Reveal one letter hint'}><HelpCircle size={12} aria-hidden="true"/> {t('games.crossword.hint_button') || 'Hint'}{hintsUsed > 0 ? ` (${hintsUsed})` : ''}</button>
                     <button type="button" onClick={checkPuzzle} className="min-h-11 px-3 py-2 bg-indigo-100 text-indigo-800 rounded text-xs font-bold hover:bg-indigo-200 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">{t('games.crossword.check')}</button>
                     <button
                       type="button"
                       onClick={() => {
                         if (!confirmReveal) { setConfirmReveal(true); return; }
                         setConfirmReveal(false);
                         revealPuzzle();
                       }}
                       onBlur={() => { if (confirmReveal) setConfirmReveal(false); }}
                       className={`min-h-11 px-3 py-2 rounded text-xs font-bold focus:ring-2 focus:ring-red-500 focus:ring-offset-2 ${confirmReveal ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}
                     >{confirmReveal ? (t('games.crossword.confirm_reveal') || 'Confirm reveal') : t('games.crossword.reveal')}</button></>}
                 </div>
             </div>
             {isTargetCrosswordLang && (hasBilingualClues || hasClueTransliterations || hasNativeClueVowels) && (
               <div className="px-4 py-2 border-b border-slate-100 bg-indigo-50/60 flex flex-wrap items-center gap-2 print:hidden" data-cw-bilingual-bar="1">
                 {hasBilingualClues && (
                   <button
                     type="button"
                     data-cw-clue-lang-toggle="1"
                     aria-pressed={clueLangMode === 'native'}
                     onClick={() => setClueLangMode(m => m === 'native' ? 'english' : 'native')}
                     className={`min-h-11 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors focus:ring-2 focus:ring-indigo-500 ${clueLangMode === 'native' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-800 border-indigo-300 hover:bg-indigo-50'}`}
                   >
                     {clueLangMode === 'native' ? `${gameLanguageLabel(t, activeCrosswordLang)} ${t('games.crossword.clues') || 'clues'}` : `${gameLanguageLabel(t, baseLang)} ${t('games.crossword.clues') || 'clues'}`}
                   </button>
                 )}
                 {hasClueTransliterations && (
                   <button
                     type="button"
                     data-cw-transliteration-toggle="1"
                     aria-pressed={showClueTransliteration}
                     onClick={() => setShowClueTransliteration(v => !v)}
                     className={`min-h-11 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors focus:ring-2 focus:ring-indigo-500 ${showClueTransliteration ? 'bg-indigo-100 text-indigo-900 border-indigo-400' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}
                   >
                     {showClueTransliteration ? gameMessage(t, 'glossary.transliteration_on', 'Transliteration: On') : gameMessage(t, 'glossary.transliteration_off', 'Transliteration: Off')}
                   </button>
                 )}
                 {hasNativeClueVowels && (
                   <button
                     type="button"
                     data-cw-vowel-marks-toggle="1"
                     aria-pressed={showClueVowelMarks}
                     onClick={() => setShowClueVowelMarks(v => !v)}
                     className={`min-h-11 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors focus:ring-2 focus:ring-indigo-500 ${showClueVowelMarks ? 'bg-indigo-100 text-indigo-900 border-indigo-400' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}
                   >
                     {showClueVowelMarks ? gameMessage(t, 'glossary.vowel_marks_on', 'Vowel marks: On') : gameMessage(t, 'glossary.vowel_marks_off', 'Vowel marks: Off')}
                   </button>
                 )}
               </div>
             )}
             <div className="flex-grow overflow-y-auto p-4 space-y-6 print:overflow-visible print:columns-2 print:gap-8">
                 <div className="print:break-inside-avoid">
                     <h4 className="font-bold text-indigo-900 uppercase tracking-wider text-xs mb-2 border-b pb-1 print:text-black">{t('games.crossword.across')}</h4>
                     <ul className="space-y-2 text-sm">
                         {clues.across.map(c => {
                             const isActiveClue = !!(selectedCell && direction === 'across' && selectedCell.r === c.row && selectedCell.c >= c.col && selectedCell.c < c.col + (c.cells ? c.cells.length : 0));
                             const clueView = getClueView(c);
                             return (
                             <li key={'a-' + c.number} className="flex items-center gap-1">
                               <button
                                 type="button"
                                 dir={clueView.isRtl ? 'rtl' : 'ltr'} lang={clueView.speechLang ? gameBcp47(clueView.speechLang) : undefined}
                                 data-cw-clue-active={isActiveClue ? 'true' : undefined}
                                 className={'min-h-11 flex-1 text-start cursor-pointer p-2 rounded transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 allo-ghov-link ' + (isActiveClue ? 'bg-yellow-100 font-bold' : '')}
                                 onClick={() => selectCrosswordClue(c, 'across')}
                               >
                                 <span className="font-bold me-1">{c.number}.</span> {clueView.displayText}
                                 {isTargetCrosswordLang && showClueTransliteration && c.transliteration && (
                                   <span dir="ltr" data-cw-clue-transliteration="1" className="ms-1.5 inline-block rounded bg-indigo-50 px-1.5 py-0.5 text-xs font-semibold text-indigo-700">({c.transliteration})</span>
                                 )}
                               </button>
                               <span className="no-print"><SpeakButton text={clueView.rawText} language={clueView.speechLang} size={11} /></span>
                             </li>
                             );
                         })}
                     </ul>
                 </div>
                 <div className="print:break-inside-avoid">
                     <h4 className="font-bold text-indigo-900 uppercase tracking-wider text-xs mb-2 border-b pb-1 print:text-black">{t('games.crossword.down')}</h4>
                     <ul className="space-y-2 text-sm">
                         {clues.down.map(c => {
                             const isActiveClue = !!(selectedCell && direction === 'down' && selectedCell.c === c.col && selectedCell.r >= c.row && selectedCell.r < c.row + (c.cells ? c.cells.length : 0));
                             const clueView = getClueView(c);
                             return (
                             <li key={'d-' + c.number} className="flex items-center gap-1">
                               <button
                                 type="button"
                                 dir={clueView.isRtl ? 'rtl' : 'ltr'} lang={clueView.speechLang ? gameBcp47(clueView.speechLang) : undefined}
                                 data-cw-clue-active={isActiveClue ? 'true' : undefined}
                                 className={'min-h-11 flex-1 text-start cursor-pointer p-2 rounded transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 allo-ghov-link ' + (isActiveClue ? 'bg-yellow-100 font-bold' : '')}
                                 onClick={() => selectCrosswordClue(c, 'down')}
                               >
                                 <span className="font-bold me-1">{c.number}.</span> {clueView.displayText}
                                 {isTargetCrosswordLang && showClueTransliteration && c.transliteration && (
                                   <span dir="ltr" data-cw-clue-transliteration="1" className="ms-1.5 inline-block rounded bg-indigo-50 px-1.5 py-0.5 text-xs font-semibold text-indigo-700">({c.transliteration})</span>
                                 )}
                               </button>
                               <span className="no-print"><SpeakButton text={clueView.rawText} language={clueView.speechLang} size={11} /></span>
                             </li>
                             );
                         })}
                     </ul>
                 </div>
             </div>
             <div className="p-2 bg-slate-50 text-[0.6875rem] text-center text-slate-600 border-t no-print">
                 {t('games.crossword.footer_tip')}
             </div>
             {/* Teacher answer key, a separate printed page. Rendered only for
                 the duration of a print so the on-screen puzzle stays unspoiled. */}
             {showAnswerKey && (
               <div className="hidden print:block break-before-page p-4" data-crossword-answer-key="true">
                 <h2 className="text-2xl font-bold text-slate-800 mb-4 text-center">{t('glossary.print_answer_key') || 'Answer key'}</h2>
                 <div className="columns-2 gap-8 text-sm">
                   {[['across', clues.across], ['down', clues.down]].map(([dirKey, list]) => (
                     <div key={dirKey} className="break-inside-avoid mb-4">
                       <h4 className="font-bold uppercase tracking-wider text-xs mb-2 border-b pb-1">{dirKey === 'across' ? t('games.crossword.across') : t('games.crossword.down')}</h4>
                       <ul className="space-y-1">
                         {list.map(c => (
                           <li key={dirKey + '-key-' + c.number}>
                             <span className="font-bold me-1">{c.number}.</span>
                             <span className="font-bold">{c.original || c.word}</span>
                             <span className="ms-2 text-slate-600">{c.clue}</span>
                           </li>
                         ))}
                       </ul>
                     </div>
                   ))}
                 </div>
               </div>
             )}
             {isWon && <div className="p-3 no-print"><GameReviewScreen score={score} title={t('games.crossword_title')} items={[...clues.across, ...clues.down].map(c => ({ label: c.word, detail: c.clue, status: wasRevealed ? 'incorrect' : 'correct' }))} onPlayAgain={() => { setIsWon(false); setWasRevealed(false); setScore(0); setHintsUsed(0); setShowErrors(false); setUserState({}); const firstClue = clues.across[0] || clues.down[0] || null; if (firstClue) { setSelectedCell({ r: firstClue.row, c: firstClue.col }); setDirection(clues.across[0] ? 'across' : 'down'); } else { setSelectedCell(null); } window.setTimeout(() => { crosswordGridRef.current?.focus?.(); }, 0); }} onClose={onClose} t={t} /></div>}
         </div>
      </div>
    </div>
  );
});
// Keep punctuation attached to words, including scripts without spaces.
const syntaxTokens = (sentence) => {
  if (/\s/.test(sentence.trim())) return sentence.trim().split(/\s+/);
  try {
    const tokens = [];
    for (const part of new Intl.Segmenter(undefined, { granularity: 'word' }).segment(sentence)) {
      if (part.isWordLike) tokens.push(part.segment);
      else if (tokens.length) tokens[tokens.length - 1] += part.segment;
      else tokens.push(part.segment);
    }
    return tokens;
  } catch (_) { return [sentence]; }
};
// Adapted readings are Markdown. Only prose is offered: headings, label lines,
// table rows, charts, dividers, links and the English translation section
// became puzzles with "#", "|", JSON or URL tiles.
const SYNTAX_SKIP_LINE = /^\s*(?:#{1,6}(?:\s|$)|\||<\/?(?:h[1-6]|table|tr)\b|(?:[-*_]\s*){3,}$)/i;
const syntaxProse = (text) => (typeof text === 'string' ? text : '').split('--- ENGLISH TRANSLATION ---')[0]
  .replace(/\[\[CHART:[\s\S]*?\]\]/g, '\n')
  .split(/\r?\n/)
  .filter(line => {
    if (SYNTAX_SKIP_LINE.test(line)) return false;
    const label = line.match(/^\s*(\*{1,2}|_{1,2})([^*_\n]+)\1\s*$/);
    return !(label && !/[.!?。！？؟।]$/.test(label[2].trim()));
  })
  .map(line => line.replace(/^\s*(?:>\s?)*(?:(?:[-+*]|\d+[.)])\s+)?/, '').replace(/\[([^\]]*)\]\([^)]*\)/g, (_m, label) => /\p{L}/u.test(label) ? label : ''))
  .join('\n');
const syntaxSentences = (text) => {
  const clean = stripGameEmoji(syntaxProse(text)).replace(/[#*_~`]/g, '');
  let candidates = [];
  for (const line of clean.split(/\n+/).filter(s => s.trim())) {
    try { candidates.push(...Array.from(new Intl.Segmenter(undefined, { granularity: 'sentence' }).segment(line), s => s.segment)); }
    catch (_) { candidates.push(...(line.match(/[^.!?。！？؟।]+[.!?。！？؟।]*["'”’]?/gu) || [])); }
  }
  return [...new Set(candidates.map(s => s.trim().replace(/\s+/g, ' ')))]
    .filter(s => { const words = syntaxTokens(s); return words.length > 3 && s.length < 150 && new Set(words).size > 1 && !/https?:\/\/|www\./i.test(s); });
};
const SyntaxScramble = React.memo(({ text, onClose, playSound, onScoreUpdate, onGameComplete }) => {
  const { t } = useContext(LanguageContext);
  const [sentences, setSentences] = useState([]);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [shuffledWords, setShuffledWords] = useState([]);
  const [userOrder, setUserOrder] = useState([]);
  const [gameStatus, setGameStatus] = useState('playing');
  const [score, setScore] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const syntaxDialogRef = useRef(null);
  const syntaxCloseRef = useRef(null);
  const syntaxFinishRef = useRef(null);
  const syntaxRoundRef = useRef(false);
  const syntaxCompleteRef = useRef(false);
  useGameDialogFocus(syntaxDialogRef, syntaxCloseRef, onClose);
  useEffect(() => { if (gameStatus === 'complete') syntaxFinishRef.current?.focus(); }, [gameStatus]);
  useEffect(() => {
    syntaxCompleteRef.current = false;
    syntaxRoundRef.current = false;
    setSentences(fisherYatesShuffle(syntaxSentences(text)).slice(0, 10));
    setCurrentSentenceIndex(0); setScore(0); setUserOrder([]); setShuffledWords([]);
    setGameStatus('playing'); setAnnouncement('');
  }, [text]);
  useEffect(() => {
    if (sentences.length > 0 && currentSentenceIndex < sentences.length) {
      const words = syntaxTokens(sentences[currentSentenceIndex]).map((word, id) => ({ id, text: word }));
      let shuffled = fisherYatesShuffle(words);
      if (shuffled.every((word, i) => word.text === words[i].text)) shuffled = [...words.slice(1), words[0]];
      syntaxRoundRef.current = false;
      setShuffledWords(shuffled); setUserOrder([]); setGameStatus('playing'); setAnnouncement('');
    } else if (sentences.length > 0 && currentSentenceIndex >= sentences.length) {
      setGameStatus('complete');
    }
  }, [sentences, currentSentenceIndex]);
  useEffect(() => {
    if (gameStatus !== 'complete' || syntaxCompleteRef.current) return;
    syntaxCompleteRef.current = true;
    if (playSound) playSound('correct');
    if (onGameComplete) onGameComplete('syntaxScramble', {
      score, sentencesCompleted: sentences.length, totalSentences: sentences.length
    });
  }, [gameStatus, score, sentences.length, playSound, onGameComplete]);
  const handleWordClick = (word, fromPool) => {
    if (syntaxRoundRef.current || gameStatus === 'complete') return;
    if (playSound) playSound('click');
    setGameStatus('playing'); setAnnouncement('');
    if (fromPool) {
      setUserOrder(prev => [...prev, word]);
      setShuffledWords(prev => prev.filter(w => w.id !== word.id));
    } else {
      setShuffledWords(prev => [...prev, word]);
      setUserOrder(prev => prev.filter(w => w.id !== word.id));
    }
    requestAnimationFrame(() => {
      const selector = fromPool ? '[data-help-key="syntax_pool_word"]' : '[data-help-key="syntax_dropped_word"]';
      (syntaxDialogRef.current?.querySelector(selector) || syntaxDialogRef.current?.querySelector('[data-help-key="syntax_check"]'))?.focus();
    });
  };
  const checkAnswer = () => {
    if (syntaxRoundRef.current || !sentences[currentSentenceIndex] || shuffledWords.length > 0) return;
    const target = syntaxTokens(sentences[currentSentenceIndex]).join(' ').normalize('NFC');
    const answer = userOrder.map(w => w.text).join(' ').normalize('NFC');
    if (answer === target) {
      syntaxRoundRef.current = true;
      const nextScore = score + 40;
      setGameStatus('correct'); setScore(nextScore);
      setAnnouncement(gameMessage(t, 'games.scramble.correct', 'Correct!'));
      if (playSound) playSound('correct');
      if (onScoreUpdate) onScoreUpdate(nextScore, "Syntax Scramble");
    } else {
      setGameStatus('incorrect');
      setAnnouncement(gameMessage(t, 'games.syntax.try_again', 'Try again. Select a word in your sentence to return it to the word bank.'));
      if (playSound) playSound('incorrect');
    }
  };
  const nextRound = () => {
    if (gameStatus !== 'correct') return;
    setGameStatus('playing');
    setCurrentSentenceIndex(prev => prev + 1);
  };
  return (
    <div role="presentation" className={`fixed inset-0 z-[260] bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4${useReducedMotion() ? '' : ' animate-in motion-reduce:animate-none zoom-in-95'}` }>
      <div ref={syntaxDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="syntax-game-title" data-organizer-game="syntax" data-org-modal="true" className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div data-game-header="true" className="bg-indigo-600 p-4 text-white flex flex-wrap gap-3 justify-between items-center">
           <h3 id="syntax-game-title" className="font-bold text-xl flex items-center gap-2"><Layout size={24} aria-hidden="true"/> {t('games.syntax.title')}</h3>
           <div className="flex items-center gap-4">
               <div data-org-score="true" className="bg-indigo-800 px-3 py-1 rounded-full text-xs font-bold text-yellow-200 border border-indigo-400">{t('memory.score')}: {score}</div>
               <GameThemeToggle />
               <button ref={syntaxCloseRef} type="button" data-help-key="syntax_close" onClick={onClose} className="min-w-11 min-h-11 inline-flex items-center justify-center hover:bg-indigo-500 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:ring-2 focus-visible:ring-white" aria-label={t('common.close')}><X size={24} aria-hidden="true"/></button>
           </div>
        </div>
        <div data-org-canvas="true" className="p-4 sm:p-8 flex-grow flex flex-col items-center bg-slate-50 gap-5 overflow-y-auto">
           {sentences.length === 0 ? (
               <p role="status" data-org-banner="true" className="w-full rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900">{gameMessage(t, 'games.syntax.empty', 'Add a sentence with at least four words and fewer than 150 characters to play Syntax Scramble.')}</p>
           ) : gameStatus === 'complete' ? (
               <div role="status" aria-labelledby="syntax-complete-title" className={`text-center${useReducedMotion() ? '' : ' animate-in motion-reduce:animate-none zoom-in'}` }>
                   {!useReducedMotion() && <ConfettiExplosion />}
                   <Trophy size={64} className="text-yellow-500 mx-auto mb-4" aria-hidden="true"/>
                   <h2 id="syntax-complete-title" className="text-3xl font-black text-slate-800 mb-2">{t('games.syntax.complete')}</h2>
                   <p className="text-slate-600 mb-6">{t('games.syntax.summary', { count: sentences.length })}</p>
                    <button ref={syntaxFinishRef} type="button" data-help-key="syntax_finish" data-org-primary-btn="true" onClick={onClose} className="min-h-11 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform focus:ring-2 focus:ring-indigo-300">{t('games.syntax.finish')}</button>
               </div>
           ) : (
               <>
                <div className="w-full flex flex-wrap gap-2 justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
                    <span>{t('games.syntax.progress', { current: currentSentenceIndex + 1, total: sentences.length })}</span>
                    <span>{t('games.syntax.subtitle')}</span>
                </div>
                <div dir="auto" data-org-zone="true" data-org-state={gameStatus === 'correct' ? 'correct' : gameStatus === 'incorrect' ? 'incorrect' : 'idle'} className={`w-full min-h-[80px] p-4 rounded-xl border-2 border-dashed flex flex-wrap gap-2 items-center justify-center transition-colors ${gameStatus === 'correct' ? 'bg-green-50 border-green-400' : gameStatus === 'incorrect' ? 'bg-red-50 border-red-400' : 'bg-white border-slate-300'}`}>
                    {userOrder.length === 0 && <span className="text-slate-600 italic pointer-events-none select-none">{t('games.syntax.empty_zone')}</span>}
                    {userOrder.map((word) => (
                        <button type="button"
                            aria-label={word.text + '. ' + gameMessage(t, 'games.syntax.remove_word', 'Return to word bank')}
                            disabled={gameStatus === 'correct'}
                            key={`placed-${word.id}`}
                            data-help-key="syntax_dropped_word"
                            data-org-chip={gameStatus === 'correct' ? 'correct' : 'placed'}
                            onClick={() => handleWordClick(word, false)}
                            className={`px-3 py-2 rounded-lg min-h-11 break-words font-bold shadow-sm transition-all animate-in motion-reduce:animate-none zoom-in duration-200 ${gameStatus === 'correct' ? 'bg-green-100 text-green-800 border border-green-300 cursor-default' : 'bg-indigo-100 text-indigo-800 border border-indigo-300 hover:bg-red-100 hover:text-red-800 hover:border-red-300'}`}
                        >
                            {word.text}
                        </button>
                    ))}
                </div>
                <p role="status" aria-live="polite" aria-atomic="true" className="min-h-6 text-center text-sm font-bold text-slate-700">{announcement}</p>
                <div className="min-h-12">
                    {gameStatus === 'correct' ? (
                        <button type="button"
                            data-help-key="syntax_next" data-org-primary-btn="true" onClick={nextRound}
                            autoFocus
                            className="min-h-11 bg-green-700 hover:bg-green-800 text-white px-8 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 animate-in motion-reduce:animate-none bounce-in"
                        >
                            {t('games.syntax.next')} <ArrowRight size={18} aria-hidden="true"/>
                        </button>
                    ) : (
                        <button type="button"
                            aria-label={t('common.check_answer')}
                            id="check-btn" data-help-key="syntax_check" data-org-primary-btn="true"
                            onClick={checkAnswer}
                            disabled={shuffledWords.length > 0 || userOrder.length === 0}
                            className="min-h-11 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-full font-bold shadow-lg transition-all"
                        >
                            {t('games.syntax.check')}
                        </button>
                    )}
                </div>
                <div dir="auto" data-org-bank="true" className="flex flex-wrap gap-3 justify-center p-4 bg-slate-200/50 rounded-xl w-full border border-slate-400 min-h-[100px]">
                    {shuffledWords.map((word) => (
                        <button type="button"
                            key={word.id}
                            aria-label={word.text + '. ' + gameMessage(t, 'games.syntax.add_word', 'Add to sentence')}
                            data-help-key="syntax_pool_word" data-org-chip="pool" onClick={() => handleWordClick(word, true)}
                            className="bg-white text-slate-800 border border-slate-300 border-b-4 px-4 py-2 min-h-11 break-words rounded-lg font-bold shadow-sm hover:bg-indigo-50 hover:border-indigo-400 motion-safe:hover:-translate-y-1 active:border-b-0 motion-safe:active:translate-y-0 transition-all"
                        >
                            {word.text}
                        </button>
                    ))}
                </div>
               </>
           )}
        </div>
      </div>
    </div>
  );
});
const BingoGame = React.memo(({ data, onClose, settings, setSettings, onGenerate, bingoState, setBingoState, onGenerateAudio, selectedVoice, alloBotRef, baseLanguage }) => {
  const { t, appliedUiLanguage, currentUiLanguage } = useContext(LanguageContext) || { t: k => k };
  const uiLang = appliedUiLanguage || currentUiLanguage || '';
  const baseLang = useMemo(() => gameResolveBaseLanguage(data, baseLanguage), [data, baseLanguage]);
  useEffect(() => {
      if (onGenerate && (!bingoState.cards || bingoState.cards.length === 0)) {
          onGenerate();
      }
  }, []);
  const [isCallerMode, setIsCallerMode] = useState(false);
  const [callerQueue, setCallerQueue] = useState([]);
  const [currentCallIndex, setCurrentCallIndex] = useState(-1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [callDelay, setCallDelay] = useState(8);
  const [isHistoryVisible, setIsHistoryVisible] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const availableCallerLangs = useMemo(() => {
      const langs = [];
      const seen = new Set();
      if (Array.isArray(data)) {
          data.forEach(item => {
              if (!item || !item.translations || typeof item.translations !== 'object') return;
              Object.keys(item.translations).forEach(lang => {
                  if (seen.has(lang) || gameSameLanguage(lang, baseLang)) return;
                  const parsed = gameGlossaryTranslationParts(item.translations[lang]);
                  if (parsed.definition || parsed.spoken || parsed.term) {
                      seen.add(lang);
                      langs.push(lang);
                  }
              });
          });
      }
      return langs;
  }, [data, baseLang]);
  const availableCardLangs = useMemo(() => {
      const langs = [];
      const seen = new Set();
      if (Array.isArray(data)) {
          data.forEach(item => {
              if (!item || !item.translations || typeof item.translations !== 'object') return;
              Object.keys(item.translations).forEach(lang => {
                  if (seen.has(lang) || gameSameLanguage(lang, baseLang)) return;
                  const parsed = gameGlossaryTranslationParts(item.translations[lang]);
                  if (parsed.term) {
                      seen.add(lang);
                      langs.push(lang);
                  }
              });
          });
      }
      return langs;
  }, [data, baseLang]);
  const uiMatchedCallerLang = useMemo(() => gameMatchUiLanguage(availableCallerLangs, baseLang, uiLang), [availableCallerLangs, baseLang, uiLang]);
  const uiMatchedCardLang = useMemo(() => gameMatchUiLanguage(availableCardLangs, baseLang, uiLang), [availableCardLangs, baseLang, uiLang]);
  const userPickedCallerRef = useRef(false);
  const userPickedCardRef = useRef(false);
  const [callerLang, setCallerLang] = useState(() => uiMatchedCallerLang || baseLang);
  const [cardLang, setCardLang] = useState(() => uiMatchedCardLang || baseLang);
  const [showPrintVowels, setShowPrintVowels] = useState(true);
  const [showPrintTranslit, setShowPrintTranslit] = useState(false);
  const activeCallerLang = (!gameSameLanguage(callerLang, baseLang) && availableCallerLangs.includes(callerLang)) ? callerLang : baseLang;
  const activeCardLang = (!gameSameLanguage(cardLang, baseLang) && availableCardLangs.includes(cardLang)) ? cardLang : baseLang;
  const isTargetCallerLang = !gameSameLanguage(activeCallerLang, baseLang);
  const isTargetCardLang = !gameSameLanguage(activeCardLang, baseLang);
  const callerLangRef = useRef(activeCallerLang);
  callerLangRef.current = activeCallerLang;
  useEffect(() => {
      if (!gameSameLanguage(callerLang, baseLang) && !availableCallerLangs.includes(callerLang)) setCallerLang(uiMatchedCallerLang || baseLang);
      else if (!userPickedCallerRef.current && uiMatchedCallerLang && gameSameLanguage(callerLang, baseLang)) setCallerLang(uiMatchedCallerLang);
  }, [callerLang, availableCallerLangs, baseLang, uiMatchedCallerLang]);
  useEffect(() => {
      if (!gameSameLanguage(cardLang, baseLang) && !availableCardLangs.includes(cardLang)) setCardLang(uiMatchedCardLang || baseLang);
      else if (!userPickedCardRef.current && uiMatchedCardLang && gameSameLanguage(cardLang, baseLang)) setCardLang(uiMatchedCardLang);
  }, [cardLang, availableCardLangs, baseLang, uiMatchedCardLang]);
  const printEntryByTerm = useMemo(() => {
      const map = new Map();
      if (!isTargetCardLang || !Array.isArray(data)) return map;
      data.forEach(item => {
          if (!item || typeof item.term !== 'string') return;
          const parsed = gameGlossaryTranslationParts(item.translations ? item.translations[activeCardLang] : null);
          if (parsed.term) {
              map.set(item.term.trim(), {
                  nativeTerm: parsed.term,
                  transliteration: parsed.transliteration || '',
                  isRtl: gameScriptIsRtl(gameScriptOf(parsed.term)),
                  hasVowels: matchingHasVowelMarks(parsed.term)
              });
          }
      });
      return map;
  }, [data, activeCardLang, isTargetCardLang]);
  const printCardHasVowels = useMemo(() => {
      for (const entry of printEntryByTerm.values()) if (entry.hasVowels) return true;
      return false;
  }, [printEntryByTerm]);
  const printCardHasTranslit = useMemo(() => {
      for (const entry of printEntryByTerm.values()) if (entry.transliteration) return true;
      return false;
  }, [printEntryByTerm]);
  const resolveCallerClue = (item, langOverride) => {
      const lang = langOverride || callerLangRef.current || baseLang;
      const fallbackDef = item && item.def ? String(item.def) : '';
      if (!item || gameSameLanguage(lang, baseLang) || !item.translations || !item.translations[lang]) {
          return {
              text: fallbackDef,
              language: (item && item.definitionLanguage) || baseLang,
              isRtl: gameScriptIsRtl(gameScriptOf(fallbackDef)),
              nativeTerm: '',
              englishDef: fallbackDef
          };
      }
      const parsed = gameGlossaryTranslationParts(item.translations[lang]);
      const nativeClue = parsed.definition || parsed.spoken || parsed.term || fallbackDef;
      const hasNative = Boolean(parsed.definition || parsed.spoken || parsed.term);
      return {
          text: nativeClue,
          language: hasNative ? lang : ((item && item.definitionLanguage) || baseLang),
          isRtl: gameScriptIsRtl(gameScriptOf(nativeClue)),
          nativeTerm: parsed.term || '',
          englishDef: fallbackDef
      };
  };
  const bingoDialogRef = useRef(null);
  const bingoCloseRef = useRef(null);
  const callerAudioRef = useRef(null);
  const autoPlayTimerRef = useRef(null);
  const callerPlaybackSessionRef = useRef(0);
  const stopCallerPlayback = () => {
      callerPlaybackSessionRef.current += 1;
      if (callerAudioRef.current) { callerAudioRef.current.pause(); try { callerAudioRef.current.currentTime = 0; } catch (_) {} callerAudioRef.current = null; }
      try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
      try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
      if (autoPlayTimerRef.current) { clearTimeout(autoPlayTimerRef.current); autoPlayTimerRef.current = null; }
      setIsAudioPlaying(false); setIsAutoPlaying(false);
  };
  const handleExitCaller = () => { stopCallerPlayback(); setIsCallerMode(false); };
  const handleCloseBingo = () => { stopCallerPlayback(); onClose(); };
  useGameDialogFocus(bingoDialogRef, bingoCloseRef, handleCloseBingo);
  const startCaller = () => {
      stopCallerPlayback();
      const queue = fisherYatesShuffle((Array.isArray(data) ? data : []).filter(item => item && item.term && item.def));
      setCallerQueue(queue);
      setCurrentCallIndex(-1);
      setIsCallerMode(true);
      setIsAutoPlaying(false);
      setIsAudioPlaying(false);
      setIsHistoryVisible(true);
      setAnnouncement(t('bingo.ready'));
  };
  const playCurrentClue = async (index, langOverride) => {
      if (index < 0 || index >= callerQueue.length) return;
      const item = callerQueue[index];
      const clue = resolveCallerClue(item, langOverride);
      const textToRead = clue.text;
      if (callerAudioRef.current) {
          callerAudioRef.current.pause();
      }
      const sessionId = ++callerPlaybackSessionRef.current;
      setIsAudioPlaying(true);
      try {
          let url = null;
          if (onGenerateAudio) {
               if (typeof window !== 'undefined' && typeof window.__alloResolveGlossaryAudio === 'function') {
                   const resolved = await window.__alloResolveGlossaryAudio({ entryId: item.entryId || item.id || null, field: 'definition', language: clue.language, spokenText: textToRead });
                   url = typeof resolved === 'string' ? resolved : resolved?.audioUrl || resolved?.url || resolved?.src || null;
               }
               if (callerPlaybackSessionRef.current !== sessionId) return;
               if (!url) url = await onGenerateAudio(textToRead, selectedVoice);
               if (callerPlaybackSessionRef.current !== sessionId) return;
          }
          const isMuted = typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : (!!window.__alloGlobalMute || !!window._alloGlobalMute));
          const isTtsOff = typeof window !== 'undefined' && typeof window.__alloIsTtsOff === 'function' && !!window.__alloIsTtsOff();
          const safeVol = Math.max(0, Math.min(1, Number.isFinite(Number(window.__alloVoiceVolume)) ? Number(window.__alloVoiceVolume) : 1));
          const safeRate = Math.max(0.5, Math.min(2, Number.isFinite(Number(window.__alloPlaybackRate)) ? Number(window.__alloPlaybackRate) : 1));
          if (isMuted || isTtsOff || safeVol <= 0) {
               if (callerPlaybackSessionRef.current === sessionId) setIsAudioPlaying(false);
          } else if (url) {
               const audio = new Audio(url);
               audio.volume = safeVol;
               audio.playbackRate = safeRate;
               callerAudioRef.current = audio;
               audio.onended = () => {
                   if (callerPlaybackSessionRef.current !== sessionId) return;
                   setIsAudioPlaying(false);
               };
               audio.onerror = () => {
                   if (callerPlaybackSessionRef.current !== sessionId) return;
                   setIsAudioPlaying(false);
                   warnLog("Caller audio failed");
               };
               const playPromise = audio.play();
               if (playPromise !== undefined) await playPromise;
          } else {
               if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
                   await Promise.resolve(window.AlloSpeechPlayer.speak(textToRead, { language: clue.language })).catch(() => {});
               } else if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
                   window.speechSynthesis.cancel();
                   await new Promise((resolve) => {
                       let settled = false;
                       const finish = () => {
                           if (settled) return;
                           settled = true;
                           clearTimeout(guardTimer);
                           resolve();
                       };
                       const guardTimer = setTimeout(finish, 15000);
                       const u = new window.SpeechSynthesisUtterance(textToRead);
                       u.volume = safeVol;
                       u.rate = safeRate;
                       const bcp47 = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
                       if (bcp47) u.lang = bcp47;
                       u.onend = finish;
                       u.onerror = finish;
                       window.speechSynthesis.speak(u);
                   });
               }
               if (callerPlaybackSessionRef.current === sessionId) setIsAudioPlaying(false);
          }
      } catch (e) {
          warnLog("Caller TTS Error", e);
          if (callerPlaybackSessionRef.current !== sessionId) return;
          setIsAudioPlaying(false);
      }
  };
  const nextCall = () => {
      if (currentCallIndex < callerQueue.length - 1) {
          const nextIdx = currentCallIndex + 1;
          setCurrentCallIndex(nextIdx);
          const nextClue = resolveCallerClue(callerQueue[nextIdx]);
          setAnnouncement(`${t('bingo.current_clue')}: ${nextClue.text}`);
          playCurrentClue(nextIdx);
      } else {
          setIsAutoPlaying(false);
      }
  };
  const prevCall = () => {
      if (currentCallIndex > 0) {
          const prevIdx = currentCallIndex - 1;
          setCurrentCallIndex(prevIdx);
          const prevClue = resolveCallerClue(callerQueue[prevIdx]);
          setAnnouncement(`${t('bingo.current_clue')}: ${prevClue.text}`);
          playCurrentClue(prevIdx);
      }
  };
  const toggleAutoPlay = () => {
      const newState = !isAutoPlaying;
      setIsAutoPlaying(newState);
      if (!newState && autoPlayTimerRef.current) { clearTimeout(autoPlayTimerRef.current); autoPlayTimerRef.current = null; }
      setAnnouncement(newState ? t('bingo.start_auto') : t('bingo.stop_auto'));
      if (newState && !isAudioPlaying) {
          if (currentCallIndex === -1) {
              nextCall();
          } else {
              handleAutoStep();
          }
      }
  };
  const handleAutoStep = () => {
      if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = setTimeout(() => {
          if (isAutoPlaying) {
              nextCall();
          }
      }, callDelay * 1000);
  };
  useEffect(() => {
      if (!isAudioPlaying && isAutoPlaying && currentCallIndex >= callerQueue.length - 1) { setIsAutoPlaying(false); return; }
      if (!isAudioPlaying && isAutoPlaying && currentCallIndex < callerQueue.length - 1 && currentCallIndex !== -1) {
          handleAutoStep();
      }
      return () => {
          if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
      };
  }, [isAudioPlaying, isAutoPlaying, currentCallIndex, callDelay]);
  useEffect(() => {
      const handleMuteChanged = (ev) => {
          const muted = ev && ev.detail && typeof ev.detail.muted === 'boolean'
              ? ev.detail.muted
              : (typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : (!!window.__alloGlobalMute || !!window._alloGlobalMute)));
          if (!muted) return;
          callerPlaybackSessionRef.current += 1;
          if (callerAudioRef.current) { try { callerAudioRef.current.pause(); } catch (_) {} }
          if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') { try { window.AlloSpeechPlayer.stop(); } catch (_) {} }
          if (typeof window !== 'undefined' && window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
          setIsAudioPlaying(false);
      };
      if (typeof window !== 'undefined') window.addEventListener('alloflow-mute-changed', handleMuteChanged);
      return () => {
          if (typeof window !== 'undefined') window.removeEventListener('alloflow-mute-changed', handleMuteChanged);
          callerPlaybackSessionRef.current += 1;
          if (callerAudioRef.current) { try { callerAudioRef.current.pause(); } catch (_) {} }
          if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') { try { window.AlloSpeechPlayer.stop(); } catch (_) {} }
          if (typeof window !== 'undefined' && window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
          if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
      };
  }, []);
  return (
    <div ref={bingoDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="bingo-generator-title" className="allo-glossary-print-dialog glossary-bingo-dialog fixed inset-0 z-[260] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 motion-safe:animate-in motion-reduce:animate-none motion-safe:fade-in motion-safe:duration-300">
        <GlossaryPrintStyles />
        <div className="bg-white w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] p-6 relative bingo-modal-container">
            <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
            <GameReadingSettingsButton className="absolute top-4 right-16 no-print text-slate-600 allo-ghov-soft focus-visible:ring-indigo-500" />
            <button
                ref={bingoCloseRef}
                type="button"
                onClick={handleCloseBingo}
                data-gm-end="4" className="absolute top-4 end-4 min-w-11 min-h-11 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors motion-reduce:transition-none no-print rounded-full p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500"
                data-help-key="bingo_close_btn" aria-label={t('bingo.close_generator')}
            >
                <X size={24} aria-hidden="true" />
            </button>
            <div className="text-center mb-4 no-print pt-12 sm:pt-0">
                <h2 id="bingo-generator-title" className="text-2xl font-black text-slate-800 mb-1 flex items-center justify-center gap-2">
                    <Gamepad2 className="text-rose-500" aria-hidden="true" /> {isCallerMode ? t('bingo.caller_title') : t('bingo.generator_title')}
                </h2>
                <p className="text-slate-600 text-sm">{isCallerMode ? t('bingo.teacher_mode_desc') : t('bingo.generated_desc').replace('{count}', bingoState.cards ? bingoState.cards.length : 0)}</p>
            </div>
            <div className="flex flex-wrap justify-center items-center gap-4 mb-4 no-print bg-slate-50 p-3 rounded-xl border border-slate-400 shrink-0">
                {!isCallerMode ? (
                    <>
                        <div className="flex items-center gap-2">
                            <label htmlFor="bingo-card-count" className="text-sm font-bold text-slate-600">{t('bingo.card_count')}</label>
                            <input
                                id="bingo-card-count"
                                type="number"
                                min="1"
                                max="50"
                                value={settings.cardCount}
                                onChange={(e) => setSettings({...settings, cardCount: Math.max(1, Math.min(50, parseInt(e.target.value) || 20))})}
                                className="w-16 p-1.5 border border-slate-400 rounded-lg text-center font-bold text-slate-700 focus:ring-2 focus:ring-rose-200"
                                data-help-key="bingo_card_count_input" aria-label={t('bingo.card_count')}
                            />
                        </div>
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer select-none bg-white px-3 py-1.5 rounded-lg border border-slate-400 shadow-sm hover:border-rose-300 transition-colors">
                            <input
                                type="checkbox"
                                checked={settings.includeImages}
                                onChange={(e) => setSettings({...settings, includeImages: e.target.checked})}
                                className="rounded border-slate-300 text-rose-700 focus:ring-rose-200 h-4 w-4"
                                data-help-key="bingo_images_chk" aria-label={t('bingo.include_pictures')}
                            />
                            <div className="flex items-center gap-1">
                                <ImageIcon size={14} className="text-rose-700" aria-hidden="true"/> {t('bingo.include_pictures')}
                            </div>
                        </label>
                        {availableCardLangs.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-400 shadow-sm">
                                    <label htmlFor="bingo-card-lang" className="text-xs font-bold text-slate-600">{gameMessage(t, 'bingo.card_language', 'Card Language')}</label>
                                    <select
                                        id="bingo-card-lang"
                                        data-bingo-card-lang="1"
                                        value={activeCardLang}
                                        onChange={(e) => {
                                            const next = e.target.value;
                                            userPickedCardRef.current = true;
                                            setCardLang(next);
                                            if (!userPickedCallerRef.current && (gameSameLanguage(next, baseLang) || availableCallerLangs.includes(next))) {
                                                setCallerLang(next);
                                                callerLangRef.current = next;
                                            }
                                        }}
                                        className="text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 rounded px-1 py-0.5"
                                        aria-label={gameMessage(t, 'bingo.card_language', 'Card Language')}
                                    >
                                        <option value={baseLang}>{gameLanguageLabel(t, baseLang)}</option>
                                        {availableCardLangs.map(lang => <option key={lang} value={lang}>{gameLanguageLabel(t, lang)}</option>)}
                                    </select>
                                </div>
                                {isTargetCardLang && printCardHasVowels && (
                                    <button
                                        type="button"
                                        data-bingo-print-vowels="1"
                                        aria-pressed={showPrintVowels}
                                        onClick={() => setShowPrintVowels(v => !v)}
                                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors focus:ring-2 focus:ring-indigo-600 ${showPrintVowels ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-white border-slate-400 text-slate-700 hover:bg-slate-100'}`}
                                    >
                                        {showPrintVowels ? gameMessage(t, 'glossary.vowel_marks_on', 'Vowel marks: On') : gameMessage(t, 'glossary.vowel_marks_off', 'Vowel marks: Off')}
                                    </button>
                                )}
                                {isTargetCardLang && printCardHasTranslit && (
                                    <button
                                        type="button"
                                        data-bingo-print-translit="1"
                                        aria-pressed={showPrintTranslit}
                                        onClick={() => setShowPrintTranslit(v => !v)}
                                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors focus:ring-2 focus:ring-indigo-600 ${showPrintTranslit ? 'bg-indigo-50 border-indigo-300 text-indigo-800' : 'bg-white border-slate-400 text-slate-700 hover:bg-slate-100'}`}
                                    >
                                        {showPrintTranslit ? gameMessage(t, 'glossary.transliteration_on', 'Transliteration: On') : gameMessage(t, 'glossary.transliteration_off', 'Transliteration: Off')}
                                    </button>
                                )}
                            </div>
                        )}
                        <button type="button"
                            onClick={onGenerate}
                            className="flex items-center gap-2 bg-rose-700 hover:bg-rose-800 text-white px-5 py-2 rounded-full font-bold text-xs transition-colors shadow-sm motion-safe:active:scale-95"
                            data-help-key="bingo_regenerate_btn" aria-label={t('bingo.regenerate')}
                        >
                            <RefreshCw size={14} aria-hidden="true"/> {t('bingo.regenerate')}
                        </button>
                        <div className="w-px h-6 bg-slate-300 mx-2"></div>
                        <button type="button"
                            onClick={() => {
                                if (alloBotRef && alloBotRef.current) {
                                    alloBotRef.current.speak("Printing your Bingo cards! Have fun playing!", "excited");
                                }
                                printGlossarySheet(bingoDialogRef.current, glossarySheetPrintLabels(t, t('bingo.print_cards') || 'Bingo'));
                            }}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-full font-bold text-xs shadow-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 motion-safe:active:scale-95"
                            data-help-key="bingo_print_btn" aria-label={t('bingo.print_cards')}
                        >
                            <Printer size={16} aria-hidden="true"/> {t('bingo.print_cards')}
                        </button>
                        <div className="w-px h-6 bg-slate-300 mx-2"></div>
                        <button type="button"
                            onClick={startCaller}
                            className="bg-teal-700 text-white px-6 py-2 rounded-full font-bold text-xs shadow-lg hover:bg-teal-800 transition-colors flex items-center gap-2 motion-safe:active:scale-95"
                            data-help-key="bingo_launch_caller_btn" aria-label={t('bingo.launch_caller_aria')}
                        >
                            <Mic size={16} aria-hidden="true"/> {t('bingo.launch_caller')}
                        </button>
                    </>
                ) : (
                    <div className="flex flex-wrap items-center gap-3 w-full justify-between">
                         <button type="button"
                            onClick={handleExitCaller}
                            className="min-h-11 px-3 flex items-center gap-2 text-slate-600 hover:text-slate-700 font-bold text-xs rounded-lg focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                            data-help-key="bingo_exit_caller_btn" aria-label={t('bingo.exit_caller_aria')}
                        >
                            <ArrowDown className="rotate-90" size={14} aria-hidden="true"/> {t('bingo.exit_caller')}
                        </button>
                        <div className="flex flex-wrap items-center gap-3">
                            {availableCallerLangs.length > 0 && (
                                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-400 shadow-sm">
                                    <label htmlFor="bingo-caller-lang" className="text-xs font-bold text-slate-600 uppercase">{gameMessage(t, 'bingo.caller_language', 'Clue Language')}</label>
                                    <select
                                        id="bingo-caller-lang"
                                        data-bingo-caller-lang="1"
                                        value={activeCallerLang}
                                        onChange={(e) => {
                                            const nextLang = e.target.value;
                                            userPickedCallerRef.current = true;
                                            setCallerLang(nextLang);
                                            callerLangRef.current = nextLang;
                                            if (currentCallIndex >= 0 && callerQueue[currentCallIndex]) {
                                                stopCallerPlayback();
                                                const clue = resolveCallerClue(callerQueue[currentCallIndex], nextLang);
                                                setAnnouncement(`${t('bingo.current_clue')}: ${clue.text}`);
                                                playCurrentClue(currentCallIndex, nextLang);
                                            }
                                        }}
                                        className="text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 rounded px-1 py-0.5"
                                        aria-label={gameMessage(t, 'bingo.caller_language', 'Clue Language')}
                                    >
                                        <option value={baseLang}>{gameLanguageLabel(t, baseLang)}</option>
                                        {availableCallerLangs.map(lang => <option key={lang} value={lang}>{gameLanguageLabel(t, lang)}</option>)}
                                    </select>
                                </div>
                            )}
                            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-400 shadow-sm">
                                <label htmlFor="bingo-call-speed" className="text-xs font-bold text-slate-600 uppercase">{t('bingo.speed')}</label>
                                <input
                                    id="bingo-call-speed"
                                    type="range"
                                    min="3" max="15" step="1"
                                    value={callDelay}
                                    onChange={(e) => setCallDelay(Number(e.target.value))}
                                    className="w-24 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                                    title={t('bingo.pause_duration', { seconds: callDelay })}
                                    data-help-key="bingo_speed_slider" aria-label={t('bingo.speed')}
                                    aria-valuetext={t('bingo.pause_duration', { seconds: callDelay }) || `${callDelay}s`}
                                />
                                <span className="text-xs font-mono w-8 text-end">{callDelay}s</span>
                            </div>
                            <button type="button"
                                onClick={() => setIsHistoryVisible(prev => !prev)}
                                className={`min-w-11 min-h-11 p-2 rounded-full transition-colors focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 ${isHistoryVisible ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}`}
                                title={isHistoryVisible ? t('bingo.hide_list') : t('bingo.show_list')}
                                data-help-key="bingo_toggle_history" aria-expanded={isHistoryVisible} aria-controls="bingo-called-history" aria-label={isHistoryVisible ? t('bingo.hide_list') : t('bingo.show_list')}
                            >
                                {isHistoryVisible ? <Eye size={20} aria-hidden="true"/> : <EyeOff size={20} aria-hidden="true"/>}
                            </button>
                            <button type="button"
                                onClick={prevCall}
                                disabled={currentCallIndex <= 0}
                                className="min-w-11 min-h-11 p-2 rounded-full hover:bg-slate-200 text-slate-600 disabled:opacity-30 focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                                data-help-key="bingo_prev_clue" aria-label={t('bingo.prev_clue')}
                                title={t('bingo.prev_clue')}
                            >
                                <ArrowDown className="rotate-90" size={20} aria-hidden="true"/>
                            </button>
                            <button type="button"
                                onClick={toggleAutoPlay}
                                className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold text-sm shadow-md transition-all ${isAutoPlaying ? 'bg-red-700 text-white hover:bg-red-600' : 'bg-teal-700 text-white hover:bg-teal-800'}`}
                                data-help-key="bingo_toggle_autoplay" aria-pressed={isAutoPlaying} aria-label={isAutoPlaying ? t('bingo.stop_auto') : t('bingo.start_auto')}
                            >
                                {isAutoPlaying ? <span className="flex items-center gap-2"><StopCircle size={16} aria-hidden="true"/> {t('bingo.stop_auto')}</span> : <span className="flex items-center gap-2"><MonitorPlay size={16} aria-hidden="true"/> {t('bingo.start_auto')}</span>}
                            </button>
                            <button type="button"
                                onClick={() => { setIsAutoPlaying(false); nextCall(); }} data-help-key="bingo_next_clue"
                                disabled={currentCallIndex >= callerQueue.length - 1}
                                className="min-w-11 min-h-11 p-2 rounded-full hover:bg-slate-200 text-slate-600 disabled:opacity-30 focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                                aria-label={t('bingo.next_clue')}
                                title={t('bingo.next_clue')}
                            >
                                <ArrowDown className="-rotate-90" size={20} aria-hidden="true"/>
                            </button>
                        </div>
                        <div className="text-xs font-bold text-slate-600">
                            {currentCallIndex + 1} / {callerQueue.length}
                        </div>
                    </div>
                )}
            </div>
            {isCallerMode ? (
                <div className="flex-grow flex flex-col md:flex-row gap-4 overflow-y-auto">
                    <div className="flex-grow shrink-0 min-w-0 bg-slate-100 rounded-2xl border-4 border-teal-500 flex flex-col items-center justify-center p-4 sm:p-8 text-center relative shadow-inner">
                        {currentCallIndex >= 0 ? (
                            <div role="status" aria-live="polite" className="motion-safe:animate-in motion-reduce:animate-none motion-safe:zoom-in motion-safe:duration-300 max-w-3xl">
                                <div className="mb-6">
                                    <span className="bg-teal-100 text-teal-800 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border border-teal-200">{t('bingo.current_clue')}</span>
                                </div>
                                {(() => {
                                    const activeClue = resolveCallerClue(callerQueue[currentCallIndex], activeCallerLang);
                                    return (
                                        <>
                                            <h3 data-bingo-caller-clue={activeCallerLang} dir={activeClue.isRtl ? 'rtl' : 'ltr'} lang={gameBcp47(activeClue.language)} className="text-xl sm:text-3xl md:text-4xl break-words font-medium text-slate-800 leading-relaxed mb-4">
                                                "{activeClue.text}"
                                            </h3>
                                            {isTargetCallerLang && activeClue.englishDef && activeClue.englishDef !== activeClue.text && (
                                                <div className="pt-4 border-t border-slate-200">
                                                    <p dir="ltr" className="text-base md:text-lg text-slate-600 italic">
                                                        "{activeClue.englishDef}"
                                                    </p>
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                                {isAudioPlaying && (
                                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 text-teal-600 motion-safe:animate-pulse font-bold">
                                        <Volume2 size={24} aria-hidden="true"/> {t('status.reading')}
                                    </div>
                                )}
                                {isAutoPlaying && !isAudioPlaying && (
                                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-64 h-1 bg-slate-200 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-teal-500 motion-safe:animate-indeterminate-slide"
                                            style={{ animationDuration: `${callDelay}s` }}
                                        ></div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-slate-600">
                                <p className="text-xl font-bold">{t('bingo.ready')}</p>
                                <p className="text-sm">{t('bingo.ready_sub')}</p>
                            </div>
                        )}
                    </div>
                    <div className="w-full md:w-64 max-h-64 md:max-h-none bg-slate-50 rounded-2xl border border-slate-400 flex flex-col overflow-hidden shrink-0">
                        <div className="bg-slate-200 p-3 text-center font-bold text-slate-600 text-xs uppercase tracking-wider border-b border-slate-300 flex justify-between items-center px-4">
                            <span>{t('bingo.called_terms')}</span>
                            <span className="bg-white/50 px-2 py-0.5 rounded text-slate-600">{currentCallIndex + 1}</span>
                        </div>
                        <div id="bingo-called-history" className="flex-grow overflow-y-auto p-2 custom-scrollbar space-y-1 relative">
                            {isHistoryVisible ? (
                                <>
                                    {callerQueue.slice(0, currentCallIndex + 1).reverse().map((item, i) => {
                                        const histClue = isTargetCallerLang ? resolveCallerClue(item, activeCallerLang) : null;
                                        return (
                                        <div key={currentCallIndex - i} className={`bg-white p-3 rounded border shadow-sm flex items-center justify-between gap-2 motion-safe:animate-in motion-reduce:animate-none motion-safe:slide-in-from-left-2 ${i === 0 ? 'border-teal-400 ring-1 ring-teal-200' : 'border-slate-400'}`}>
                                            <span className="font-bold text-slate-800 text-sm">
                                                {histClue && histClue.nativeTerm ? (
                                                    <>
                                                        <bdi dir={gameScriptIsRtl(gameScriptOf(histClue.nativeTerm)) ? 'rtl' : 'ltr'} lang={gameBcp47(activeCallerLang)}>{histClue.nativeTerm}</bdi>
                                                        <span className="block text-[11px] font-medium text-slate-500">{item.term}</span>
                                                    </>
                                                ) : item.term}
                                            </span>
                                            <span className="text-xs text-slate-600 font-mono">#{currentCallIndex - i + 1}</span>
                                        </div>
                                        );
                                    })}
                                    {currentCallIndex === -1 && <p className="text-center text-slate-600 text-xs py-4 italic">{t('bingo.history_empty')}</p>}
                                </>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600/50">
                                    <EyeOff size={48} className="mb-2" aria-hidden="true"/>
                                    <p className="text-sm font-bold">{t('bingo.hide_list')}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                bingoState.cards && bingoState.cards.length > 0 ? (
                    <div className="flex-grow overflow-y-auto custom-scrollbar bg-slate-100 p-4 rounded-xl border border-slate-400 relative bingo-scroll-container">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:grid-cols-2 print:gap-4 print:block" id="bingo-print-area">
                            {bingoState.cards.map((card, cardIdx) => (
                                <div key={cardIdx} className="bg-white p-6 rounded-xl border-4 border-slate-800 shadow-sm aspect-square flex flex-col page-break-inside-avoid break-inside-avoid mb-8 print:mb-4 print:inline-block print:w-[48%] print:align-top print:mx-[1%] print:border-2">
                                    <div className="text-center mb-4 border-b-2 border-slate-800 pb-2">
                                        <h3 className="text-3xl font-black tracking-[0.5em] text-slate-800 uppercase">{t('common.bingo')}</h3>
                                    </div>
                                    <div
                                        className="grid gap-1 flex-grow"
                                        style={{
                                            gridTemplateColumns: `repeat(${Math.sqrt(card.length)}, 1fr)`,
                                            gridTemplateRows: `repeat(${Math.sqrt(card.length)}, 1fr)`,
                                            aspectRatio: '1/1',
                                        }}
                                    >
                                        {card.map((cell, cellIdx) => (
                                            <div
                                                key={cellIdx}
                                                className={`border border-slate-400 flex flex-col items-center justify-center text-center p-1 text-xs font-bold leading-tight overflow-hidden break-words ${cell.type === 'free' ? 'bg-yellow-400 text-black print:bg-black print:text-white border-yellow-500' : 'bg-slate-50 text-slate-700'}`}
                                            >
                                                {cell.type === 'free' ? (
                                                    <span className="text-black font-black print:text-white">★ {t('bingo.free_space')} ★</span>
                                                ) : (
                                                    <>
                                                        {settings.includeImages && cell.image && (
                                                            <img loading="lazy"
                                                                src={cell.image}
                                                                alt=""
                                                                className="w-8 h-8 md:w-10 md:h-10 object-contain mb-1 mix-blend-multiply"
                                                            />
                                                        )}
                                                        {(() => {
                                                            const printEntry = isTargetCardLang && typeof cell.term === 'string' ? printEntryByTerm.get(cell.term.trim()) : null;
                                                            if (printEntry && printEntry.nativeTerm) {
                                                                return (
                                                                    <>
                                                                        <bdi dir={printEntry.isRtl ? 'rtl' : 'ltr'} lang={gameBcp47(activeCardLang)} data-bingo-print-term={activeCardLang} className="text-xs sm:text-sm font-bold leading-tight">
                                                                            {showPrintVowels ? printEntry.nativeTerm : matchingStripVowelMarks(printEntry.nativeTerm)}
                                                                        </bdi>
                                                                        {showPrintTranslit && printEntry.transliteration && (
                                                                            <span dir="ltr" data-bingo-print-translit={activeCardLang} className="block text-[10px] font-medium text-indigo-700 leading-tight mt-0.5">
                                                                                {printEntry.transliteration}
                                                                            </span>
                                                                        )}
                                                                    </>
                                                                );
                                                            }
                                                            return <span>{cell.term}</span>;
                                                        })()}
                                                    </>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex-grow flex items-center justify-center bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 m-4 h-64" role="status" aria-busy="true" aria-live="polite">
                         <div className="flex flex-col items-center gap-3 text-slate-600">
                             <RefreshCw size={32} className="animate-spin motion-reduce:animate-none text-rose-700" aria-hidden="true"/>
                             <span className="font-bold text-sm">{t('bingo.initializing_board')}</span>
                         </div>
                    </div>
                )
            )}
        </div>
        <style>{`
            @media print {
                :where(body:has(#bingo-print-area)) * { visibility: hidden; }
                #bingo-print-area, #bingo-print-area * { visibility: visible; }
                #bingo-print-area {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 100%;
                    margin: 0;
                    padding: 0;
                    background: white;
                }
                .bingo-modal-container {
                    position: static !important;
                    width: 100% !important;
                    max-width: 100% !important;
                    height: auto !important;
                    max-height: none !important;
                    overflow: visible !important;
                    background: white !important;
                    box-shadow: none !important;
                    border: none !important;
                }
                .bingo-scroll-container {
                    overflow: visible !important;
                    height: auto !important;
                    max-height: none !important;
                    background: white !important;
                    border: none !important;
                }
                .no-print { display: none !important; }
                .page-break-inside-avoid { break-inside: avoid; page-break-inside: avoid; }
            }
.bridge-send-overlay {
  position: fixed; inset: 0; z-index: 9998;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(6px);
  animation: bridgeFadeIn 0.3s ease-out;
}
.bridge-send-panel {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
  border-radius: 20px; padding: 28px; max-width: 520px; width: 90vw;
  color: #e2e8f0; box-shadow: 0 20px 50px rgba(0,0,0,0.4), 0 0 60px rgba(20,184,166,0.1);
  animation: bridgeSlideUp 0.4s ease-out;
  border: 1px solid rgba(20,184,166,0.25);
}
.bridge-send-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 18px; padding-bottom: 12px;
  border-bottom: 1px solid rgba(20,184,166,0.2);
}
.bridge-send-header h2 { font-size: 16px; font-weight: 700; margin: 0; color: #5eead4; }
.bridge-send-input {
  width: 100%; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 12px; padding: 14px; color: #e2e8f0; font-size: 15px;
  line-height: 1.6; resize: vertical; min-height: 100px;
  transition: border-color 0.2s; outline: 3px solid transparent; outline-offset: 2px; font-family: inherit;
}
.bridge-send-input:focus-visible { border-color: #5eead4; outline-color: #5eead4; box-shadow: 0 0 0 3px #0f172a, 0 0 0 6px #5eead4; }
.bridge-send-input::placeholder { color: rgba(148,163,184,0.6); }
.bridge-send-modes {
  display: flex; gap: 8px; margin: 14px 0;
}
.bridge-send-mode-btn {
  flex: 1; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
  color: #94a3b8; padding: 10px 8px; border-radius: 12px; cursor: pointer;
  font-size: 12px; font-weight: 600; text-align: center;
  transition: all 0.2s;
}
.bridge-send-mode-btn:hover { background: rgba(255,255,255,0.1); color: #cbd5e1; }
.bridge-send-mode-btn.active {
  background: rgba(20,184,166,0.15); border-color: rgba(20,184,166,0.4);
  color: #5eead4; box-shadow: 0 0 12px rgba(20,184,166,0.15);
}
.bridge-send-target-row {
  display: flex; align-items: center; gap: 10px; margin-bottom: 16px;
}
.bridge-send-target-label { font-size: 12px; font-weight: 600; color: #64748b; }
.bridge-send-target-select {
  flex: 1; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
  color: #e2e8f0; padding: 8px 12px; border-radius: 10px; font-size: 13px;
  outline: 3px solid transparent; outline-offset: 2px; cursor: pointer;
}
.bridge-send-target-select option { background: #1e293b; color: #e2e8f0; }
.bridge-send-mode-btn:focus-visible,
.bridge-send-target-select:focus-visible,
.bridge-send-btn:focus-visible {
  outline: 3px solid #5eead4;
  outline-offset: 2px;
}
.bridge-send-mode-btn,
.bridge-send-target-select,
.bridge-send-btn { min-height: 44px; }
.bridge-send-btn {
  width: 100%; background: linear-gradient(135deg, #0d9488, #14b8a6);
  border: none; color: white; padding: 14px; border-radius: 14px;
  font-size: 15px; font-weight: 700; cursor: pointer;
  transition: all 0.2s; box-shadow: 0 4px 15px rgba(20,184,166,0.3);
}
.bridge-send-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(20,184,166,0.4); }
.bridge-send-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.bridge-offline-notice {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 14px; margin-bottom: 12px;
  background: rgba(234,179,8,0.1); border: 1px solid rgba(234,179,8,0.25);
  border-radius: 10px; font-size: 12px; color: #fbbf24;
}
.visual-panel-grid { display: grid; gap: 8px; margin: 8px 0; list-style: none; padding: 0; }
.visual-panel-grid.layout-before-after,
.visual-panel-grid.layout-comparison { grid-template-columns: 1fr 1fr; }
.visual-panel-grid.layout-sequence { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 6px; }
.visual-panel-grid.layout-labeled-diagram,
.visual-panel-grid.layout-single { grid-template-columns: 1fr; }
.visual-panel { position: relative; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: white; transition: box-shadow 0.2s; margin: 0; padding: 0; list-style: none; }
.visual-panel:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
.visual-panel img { width: 100%; display: block; max-height: 320px; object-fit: contain; background: #f8fafc; }
.visual-panel-role { display: block; text-align: center; background: linear-gradient(135deg, #4f46e5, #6366f1); color: white; font-size: 12px; font-weight: 800; padding: 4px 0; text-transform: uppercase; letter-spacing: 0.8px; font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; }
.visual-label { position: absolute !important; display: flex; align-items: center; gap: 4px; background: linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(139,92,246,0.15) 100%), rgba(255,255,255,0.92); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 800; color: #1e1b4b; border: 2px solid rgba(99,102,241,0.5); box-shadow: 0 4px 16px rgba(99,102,241,0.25), inset 0 1px 0 rgba(255,255,255,0.6); pointer-events: auto; cursor: pointer; transition: opacity 0.3s, transform 0.2s, box-shadow 0.2s; font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; letter-spacing: 0.02em; z-index: 4; }
.visual-label::before { content: ''; position: absolute; left: -6px; top: 50%; transform: translateY(-50%); width: 8px; height: 8px; background: #6366f1; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 6px rgba(99,102,241,0.5); }
.visual-label:hover { transform: scale(1.08) translateY(-1px); border-color: #6366f1; box-shadow: 0 6px 20px rgba(99,102,241,0.3), inset 0 1px 0 rgba(255,255,255,0.5); }
.visual-label.hidden-label { opacity: 0; pointer-events: none; }
.visual-label input { border: none; background: transparent; font-size: 14px; font-weight: 800; color: #1e1b4b; outline: 3px solid transparent; outline-offset: 2px; width: 100%; min-width: 60px; font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; }
.visual-caption { padding: 4px 10px; font-size: 11px; color: #64748b; text-align: center; background: #f8fafc; border-top: 1px solid #f1f5f9; font-weight: 500; font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; letter-spacing: 0.01em; line-height: 1.2; margin: 0; }
.visual-panel-actions { position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; opacity: 0.6; transition: opacity 0.2s; }
.visual-panel:hover .visual-panel-actions { opacity: 1; }
.visual-panel-actions button { min-width: 32px; min-height: 32px; background: rgba(255,255,255,0.9); backdrop-filter: blur(4px); border: 1px solid rgba(0,0,0,0.1); border-radius: 6px; padding: 4px 8px; cursor: pointer; font-size: 11px; transition: background 0.2s; }
.visual-panel-actions button:hover { background: #eef2ff; border-color: #6366f1; }
.visual-leader-line { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
.visual-leader-line line { stroke: #6366f1; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.7; }
.leader-line-group:hover .anchor-dot { opacity: 0.85 !important; r: 2 !important; }
.visual-panel.drag-over { outline: 3px dashed #6366f1; outline-offset: -3px; background: #eef2ff; }
.visual-panel[draggable="true"] { cursor: grab; }
.visual-panel[draggable="true"]:active { cursor: grabbing; opacity: 0.7; }
.visual-label[tabindex]:not(:focus-visible) { outline: 3px solid transparent; outline-offset: 2px; }
.visual-label:focus-visible,
.visual-label input:focus-visible,
.visual-label button:focus-visible,
.visual-panel-actions button:focus-visible,
.visual-undo-redo button:focus-visible,
.drawing-toolbar button:focus-visible,
.drawing-toolbar [role="radio"]:focus-visible,
.visual-grid-controls button:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
  box-shadow: 0 0 0 2px #ffffff;
}
.visual-undo-redo { display: flex; gap: 4px; }
.visual-undo-redo button { min-width: 32px; min-height: 32px; background: white; border: 1px solid #e2e8f0; border-radius: 6px; padding: 4px 8px; font-size: 12px; cursor: pointer; color: #64748b; transition: all 0.15s; }
.visual-undo-redo button:hover:not(:disabled) { background: #f1f5f9; border-color: #6366f1; color: #4f46e5; }
.visual-undo-redo button:disabled { opacity: 0.3; cursor: not-allowed; }
.drawing-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 3; }
.drawing-overlay.active { cursor: crosshair; }
.drawing-overlay svg { width: 100%; height: 100%; }
.drawing-toolbar { display: flex; gap: 4px; align-items: center; }
.drawing-toolbar button { min-width: 32px; min-height: 32px; padding: 4px 8px; border-radius: 6px; border: 1px solid #e2e8f0; background: white; font-size: 11px; cursor: pointer; transition: all 0.15s; }
.drawing-toolbar button:hover { background: #fef3c7; border-color: #f59e0b; }
.drawing-toolbar button.active { background: #fbbf24; color: #78350f; border-color: #f59e0b; }
.drawing-toolbar .color-dot { width: 32px; height: 32px; border-radius: 50%; border: 2px solid #e2e8f0; cursor: pointer; transition: transform 0.15s; }
.drawing-toolbar .color-dot:hover { transform: scale(1.2); }
.drawing-toolbar .color-dot.selected { border-color: #1e293b; transform: scale(1.15); box-shadow: 0 0 0 2px rgba(0,0,0,0.1); }
.visual-panel.adding-label { cursor: crosshair !important; }
.visual-panel.adding-label::after { content: '+ Click to place label'; position: absolute; bottom: 50%; left: 50%; transform: translate(-50%, 50%); background: rgba(99,102,241,0.9); color: white; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; pointer-events: none; z-index: 10; animation: pulse 1.5s infinite; }
.visual-grid-controls { display: flex; gap: 6px; align-items: center; justify-content: flex-start; flex-wrap: wrap; margin-bottom: 6px; }
.visual-grid-controls button { min-height: 32px; display: flex; align-items: center; gap: 4px; padding: 6px 12px; border-radius: 8px; border: 1px solid #e2e8f0; background: white; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.2s; color: #475569; touch-action: manipulation; }
.bridge-send-btn, .visual-panel-actions button, .visual-undo-redo button, .drawing-toolbar button, .drawing-toolbar .color-dot { touch-action: manipulation; }
.visual-grid-controls button:hover { background: #eef2ff; border-color: #6366f1; color: #4f46e5; }
.visual-grid-controls button.active { background: #4f46e5; color: white; border-color: #4f46e5; }
.visual-label:hover .label-delete-btn { visibility: visible !important; }
.visual-sequence-arrow { display: flex; align-items: center; justify-content: center; font-size: 10px; color: #e2e8f0; align-self: center; padding: 0; margin: 0; line-height: 1; height: 12px; letter-spacing: 2px; }
@media (prefers-reduced-motion: reduce) {
  .bridge-send-overlay,
  .bridge-send-panel,
  .visual-panel,
  .visual-label,
  .visual-panel-actions,
  .visual-undo-redo button,
  .drawing-toolbar button,
  .drawing-toolbar .color-dot,
  .visual-grid-controls button { animation: none !important; transition: none !important; }
  .visual-panel.adding-label::after { animation: none !important; }
}
@media (forced-colors: active) {
  .bridge-send-input:focus-visible,
  .bridge-send-mode-btn:focus-visible,
  .bridge-send-target-select:focus-visible,
  .bridge-send-btn:focus-visible,
  .visual-label:focus-visible,
  .visual-label input:focus-visible,
  .visual-label button:focus-visible,
  .visual-panel-actions button:focus-visible,
  .visual-undo-redo button:focus-visible,
  .drawing-toolbar button:focus-visible,
  .drawing-toolbar [role="radio"]:focus-visible,
  .visual-grid-controls button:focus-visible { outline-color: Highlight; box-shadow: none; }
}
@media (max-width: 640px) {
  .visual-panel-grid.layout-before-after,
  .visual-panel-grid.layout-comparison { grid-template-columns: 1fr; }
}
.bridge-term-chip-interactive { cursor: default; }
.bridge-term-save-btn:hover {
  background: rgba(99,102,241,0.3) !important;
  border-color: rgba(165,180,252,0.6) !important;
  color: #c7d2fe !important;
  transform: scale(1.1);
}
.bridge-overlay {
  position: fixed; inset: 0; z-index: 9999;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(8px);
  animation: bridgeFadeIn 0.3s ease-out;
}
@keyframes bridgeFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes bridgeSlideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.bridge-panel {
  background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e1b4b 100%);
  border-radius: 24px; padding: 32px; max-width: 640px; width: 92vw;
  max-height: 85vh; overflow-y: auto; color: #e2e8f0;
  box-shadow: 0 25px 60px rgba(0,0,0,0.5), 0 0 80px rgba(99,102,241,0.15);
  animation: bridgeSlideUp 0.4s ease-out;
  border: 1px solid rgba(99,102,241,0.3);
}
.bridge-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 20px; padding-bottom: 12px;
  border-bottom: 1px solid rgba(99,102,241,0.2);
}
.bridge-header h2 { font-size: 18px; font-weight: 700; margin: 0; color: #c7d2fe; }
.bridge-close-btn {
  background: rgba(255,255,255,0.1); border: none; color: #94a3b8;
  width: 32px; height: 32px; border-radius: 50%; cursor: pointer;
  font-size: 16px; display: flex; align-items: center; justify-content: center;
  transition: all 0.2s;
}
.bridge-close-btn:hover { background: rgba(255,255,255,0.2); color: #fff; }
.bridge-image-container {
  border-radius: 16px; overflow: hidden; margin-bottom: 20px;
  border: 2px solid rgba(99,102,241,0.3);
}
.bridge-image-container img { width: 100%; height: auto; display: block; }
.bridge-text-block {
  background: rgba(255,255,255,0.06); border-radius: 16px;
  padding: 20px; margin-bottom: 16px;
  border: 1px solid rgba(255,255,255,0.08);
}
.bridge-lang-label {
  font-size: 12px; font-weight: 600; text-transform: uppercase;
  letter-spacing: 0.05em; color: #818cf8; margin-bottom: 10px;
  display: flex; align-items: center; gap: 6px;
}
.bridge-text {
  font-size: 20px; line-height: 1.7; font-weight: 400;
  color: #e2e8f0; letter-spacing: 0.01em;
}
.bridge-word { display: inline; transition: all 0.15s ease; padding: 1px 2px; border-radius: 4px; }
.bridge-word-active {
  background: rgba(251,191,36,0.35); color: #fbbf24;
  font-weight: 600; text-shadow: 0 0 10px rgba(251,191,36,0.3);
}
.bridge-audio-controls {
  display: flex; align-items: center; gap: 10px; margin-top: 12px;
}
.bridge-play-btn {
  background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none;
  color: white; padding: 8px 16px; border-radius: 12px; cursor: pointer;
  font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px;
  transition: all 0.2s; box-shadow: 0 2px 8px rgba(99,102,241,0.3);
}
.bridge-play-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(99,102,241,0.4); }
.bridge-play-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.bridge-play-btn.playing { animation: bridgePulse 1.5s infinite; }
@keyframes bridgePulse { 0%, 100% { box-shadow: 0 2px 8px rgba(99,102,241,0.3); } 50% { box-shadow: 0 2px 20px rgba(99,102,241,0.6); } }
@keyframes bridgeSpinnerSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.bridge-progress {
  flex: 1; height: 6px; background: rgba(255,255,255,0.1);
  border-radius: 3px; overflow: hidden;
}
.bridge-progress-bar {
  height: 100%; background: linear-gradient(90deg, #6366f1, #a78bfa);
  border-radius: 3px; transition: width 0.3s linear;
}
.bridge-actions {
  display: flex; gap: 10px; margin-top: 20px; padding-top: 16px;
  border-top: 1px solid rgba(99,102,241,0.2);
  flex-wrap: wrap;
}
.bridge-action-btn {
  background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12);
  color: #c7d2fe; padding: 10px 18px; border-radius: 12px;
  cursor: pointer; font-size: 13px; font-weight: 500;
  transition: all 0.2s; flex: 1; text-align: center; min-width: 120px;
}
.bridge-action-btn:hover { background: rgba(255,255,255,0.15); color: #fff; transform: translateY(-1px); }
        `}</style>
    </div>
  );
});
const StudentBingoGame = React.memo(({ data, onClose, playSound, onGameComplete, baseLanguage }) => {
  const { t, appliedUiLanguage, currentUiLanguage } = useContext(LanguageContext) || { t: k => k };
  const uiLang = appliedUiLanguage || currentUiLanguage || '';
  const baseLang = useMemo(() => gameResolveBaseLanguage(data, baseLanguage), [data, baseLanguage]);
  const reducedMotion = useReducedMotion();
  const [grid, setGrid] = useState([]);
  const [cardVersion, setCardVersion] = useState(0);
  const availableLangs = useMemo(() => {
    const langs = [];
    const seen = new Set();
    if (Array.isArray(data)) {
      data.forEach(item => {
        if (!item || !item.translations || typeof item.translations !== 'object') return;
        Object.keys(item.translations).forEach(lang => {
          if (seen.has(lang) || gameSameLanguage(lang, baseLang)) return;
          const parsed = gameGlossaryTranslationParts(item.translations[lang]);
          if (parsed.term) {
            seen.add(lang);
            langs.push(lang);
          }
        });
      });
    }
    return langs;
  }, [data, baseLang]);
  const uiMatchedLang = useMemo(() => gameMatchUiLanguage(availableLangs, baseLang, uiLang), [availableLangs, baseLang, uiLang]);
  const userPickedLangRef = useRef(false);
  const [bingoLang, setBingoLang] = useState(() => uiMatchedLang || baseLang);
  const [showVowelMarks, setShowVowelMarks] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [audioHintsEnabled, setAudioHintsEnabled] = useState(false);
  const activeLang = (!gameSameLanguage(bingoLang, baseLang) && availableLangs.includes(bingoLang)) ? bingoLang : baseLang;
  const isTargetLang = !gameSameLanguage(activeLang, baseLang);
  useEffect(() => {
    if (!gameSameLanguage(bingoLang, baseLang) && !availableLangs.includes(bingoLang)) setBingoLang(uiMatchedLang || baseLang);
    else if (!userPickedLangRef.current && uiMatchedLang && gameSameLanguage(bingoLang, baseLang)) setBingoLang(uiMatchedLang);
  }, [bingoLang, availableLangs, baseLang, uiMatchedLang]);
  const bingoEntries = useMemo(() => (Array.isArray(data) ? data : []).filter(item => {
    if (!item || typeof item.term !== 'string' || !item.term.trim()) return false;
    if (isTargetLang) {
      const parsed = gameGlossaryTranslationParts(item.translations ? item.translations[activeLang] : null);
      return !!parsed.term;
    }
    return true;
  }).map(item => {
    const parsed = isTargetLang ? gameGlossaryTranslationParts(item.translations ? item.translations[activeLang] : null) : { term: '', transliteration: '' };
    const nativeTerm = parsed.term || '';
    return {
      term: item.term.trim(),
      image: item.image || item.imageUrl || null,
      nativeTerm,
      transliteration: parsed.transliteration || '',
      isRtl: nativeTerm ? gameScriptIsRtl(gameScriptOf(nativeTerm)) : false,
      hasVowels: matchingHasVowelMarks(nativeTerm)
    };
  }), [data, activeLang, isTargetLang]);
  const bingoDataKey = useMemo(() => activeLang + '::' + bingoEntries.map(e => e.term + ':' + (e.nativeTerm || '') + ':' + (e.image ? String(e.image).length : 0)).join('|'), [bingoEntries, activeLang]);
  const [marks, setMarks] = useState(new Set());
  const [isWon, setIsWon] = useState(false);
  // Images-on toggle. Default true so vocabulary pictures appear by default in
  // Play Bingo (matches the teacher batch-generator's default). Local state so
  // students can flip pictures off mid-game without affecting the parent.
  const [showImages, setShowImages] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const studentBingoDialogRef = useRef(null);
  const studentBingoCloseRef = useRef(null);
  const bingoCompleteFiredRef = useRef(false);
  useGameDialogFocus(studentBingoDialogRef, studentBingoCloseRef, onClose);
  useEffect(() => {
      const entries = bingoEntries;
      bingoCompleteFiredRef.current = false;
      setGrid([]); setMarks(new Set()); setIsWon(false); setAnnouncement('');
      const terms = [...new Set(entries.map(item => item.term))];
      if (!terms.length) return;
      let pool = [...terms];
      const itemsNeeded = 24;
      if (pool.length < itemsNeeded) {
          while (pool.length < itemsNeeded) {
              pool = [...pool, ...terms];
          }
      }
      const shuffled = fisherYatesShuffle(pool).slice(0, itemsNeeded);
      const newGrid = [];
      let termIdx = 0;
      for(let r=0; r<5; r++) {
          const row = [];
          for(let c=0; c<5; c++) {
              if (r===2 && c===2) {
                  row.push({ type: 'free', text: t('bingo.free_space') });
              } else {
                  const matchingEntry = entries.find(d => d.term === shuffled[termIdx]);
                  // Glossary items store the generated picture under `image` (data URL or http URL).
                  // Falls back to `imageUrl` for any future variants.
                  row.push({
                    type: 'term',
                    text: isTargetLang && matchingEntry?.nativeTerm ? matchingEntry.nativeTerm : shuffled[termIdx],
                    enTerm: shuffled[termIdx],
                    nativeTerm: matchingEntry?.nativeTerm || '',
                    transliteration: matchingEntry?.transliteration || '',
                    isRtl: !!matchingEntry?.isRtl,
                    hasVowels: !!matchingEntry?.hasVowels,
                    targetLang: isTargetLang ? activeLang : '',
                    imageUrl: matchingEntry?.image || matchingEntry?.imageUrl || null
                  });
                  termIdx++;
              }
          }
          newGrid.push(row);
      }
      setGrid(newGrid);
      setMarks(new Set(['2-2']));
      setIsWon(false);
      setAnnouncement(t('bingo.card_ready_announcement') || 'Bingo card ready. Select a square to mark or unmark it.');
  }, [bingoDataKey, cardVersion]);
  const toggleCell = (r, c) => {
      const key = `${r}-${c}`;
      if (key === "2-2") return;
      const newMarks = new Set(marks);
      if (newMarks.has(key)) {
          newMarks.delete(key);
          if (playSound) playSound('click');
      } else {
          newMarks.add(key);
          if (playSound) playSound('click');
      }
      setMarks(newMarks);
      const cellObj = grid[r][c];
      setAnnouncement(`${cellObj.text} ${newMarks.has(key) ? 'marked' : 'unmarked'}`);
      if (audioHintsEnabled && cellObj && cellObj.type === 'term' && cellObj.text && typeof window !== 'undefined') {
          const player = window.AlloSpeechPlayer;
          if (player && typeof player.speak === 'function') {
              const speakLang = cellObj.targetLang || (baseLang !== 'English' ? baseLang : '');
              if (speakLang) player.speak(String(cellObj.text), { language: speakLang });
              else player.speak(String(cellObj.text));
          }
      }
      checkWin(newMarks);
  };
  const checkWin = (currentMarks) => {
      const isMarked = (r, c) => currentMarks.has(`${r}-${c}`);
      let win = false;
      for(let r=0; r<5; r++) {
          if ([0,1,2,3,4].every(c => isMarked(r, c))) win = true;
      }
      for(let c=0; c<5; c++) {
          if ([0,1,2,3,4].every(r => isMarked(r, c))) win = true;
      }
      if ([0,1,2,3,4].every(i => isMarked(i, i))) win = true;
      if ([0,1,2,3,4].every(i => isMarked(i, 4-i))) win = true;
      setIsWon(win);
      if (win && !bingoCompleteFiredRef.current) {
          bingoCompleteFiredRef.current = true;
          setAnnouncement(t('bingo.win_message'));
          if(playSound) playSound('correct');
          if (onGameComplete) {
            onGameComplete('bingo', {
              cellsMarked: currentMarks.size,
              totalCells: 25,
              winPattern: 'line',
            });
          }
      }
  };
  return (
    <div ref={studentBingoDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="student-bingo-title" className="fixed inset-0 z-[260] bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center p-2 sm:p-4 motion-safe:animate-in motion-reduce:animate-none motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300">
        <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
        {isWon && !reducedMotion && <ConfettiExplosion />}
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-indigo-500 flex flex-col max-h-[90vh]">
            <div data-game-header="true" className="bg-indigo-600 p-4 text-white flex flex-wrap justify-between items-center gap-3 shrink-0">
                 <div className="flex items-center gap-3 min-w-0">
                     <div className="bg-white/20 p-2 rounded-full"><Gamepad2 size={24} aria-hidden="true" /></div>
                     <div>
                         <h2 id="student-bingo-title" className="font-black text-xl sm:text-2xl uppercase tracking-wider sm:tracking-widest break-words">{t('bingo.student_title')}</h2>
                         <p className="text-indigo-50 text-xs font-bold">{t('bingo.click_hint')}</p>
                     </div>
                 </div>
                 <div className="flex flex-wrap items-center gap-2">
                 {availableLangs.length > 0 && (
                    <select
                      aria-label={t('common.selection') || 'Card language'}
                      data-bingo-lang-select="1"
                      value={activeLang}
                      onChange={e => { userPickedLangRef.current = true; setBingoLang(e.target.value); }}
                      className="min-h-11 text-xs font-bold text-indigo-800 bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-700 cursor-pointer shadow-sm"
                    >
                      <option value={baseLang}>{gameLanguageLabel(t, baseLang)}</option>
                      {availableLangs.map(lang => (
                        <option key={lang} value={lang}>{gameLanguageLabel(t, lang)}</option>
                      ))}
                    </select>
                 )}
                 <button
                    type="button"
                    onClick={() => setShowImages(v => !v)}
                    className={`min-w-11 min-h-11 p-2 rounded-full transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white focus-visible:ring-offset-indigo-700 ${showImages ? 'bg-white/20 hover:bg-white/30' : 'hover:bg-indigo-500'}`}
                    aria-pressed={showImages}
                    aria-label={t('bingo.toggle_images_aria') || 'Toggle picture cards'}
                    title={showImages ? (t('bingo.hide_images_title') || 'Hide pictures') : (t('bingo.show_images_title') || 'Show pictures')}
                 >
                    <ImageIcon size={20} aria-hidden="true" className={showImages ? 'text-white' : 'text-indigo-200'} />
                 </button>
                 <button type="button" data-help-key="bingo_new_card" onClick={() => setCardVersion(value => value + 1)}
                   className="min-h-11 px-3 rounded-lg border border-indigo-300 font-bold text-sm hover:bg-indigo-600 focus-visible:ring-2 focus-visible:ring-white">
                   {gameMessage(t, 'games.bingo.new_card', 'New card')}
                 </button>
                 <GameThemeToggle showReadingSettings={false} />
                 <GameReadingSettingsButton className="text-white hover:bg-indigo-600 focus-visible:ring-white focus-visible:ring-offset-indigo-700" />
                 <button ref={studentBingoCloseRef} type="button" onClick={onClose} className="min-w-11 min-h-11 p-2 hover:bg-indigo-500 rounded-full transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-white focus:ring-offset-indigo-700" aria-label={t('bingo.close_game_aria')}>
                     <X size={24} aria-hidden="true" />
                 </button>
                 </div>
            </div>
            {isTargetLang && grid.length > 0 && (
              <div className="px-4 py-2 bg-indigo-100/80 border-b border-indigo-200 flex flex-wrap items-center justify-center gap-2 shrink-0" data-bingo-lang-controls="1">
                {bingoEntries.some(e => e.hasVowels) && (
                  <button
                    type="button"
                    onClick={() => setShowVowelMarks(v => !v)}
                    aria-pressed={showVowelMarks}
                    data-bingo-vowel-marks-toggle="1"
                    className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors focus:ring-2 focus:ring-indigo-500 ${showVowelMarks ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}
                  >
                    {showVowelMarks ? gameMessage(t, 'glossary.vowel_marks_on', 'Vowel marks: On') : gameMessage(t, 'glossary.vowel_marks_off', 'Vowel marks: Off')}
                  </button>
                )}
                {bingoEntries.some(e => e.transliteration) && (
                  <button
                    type="button"
                    onClick={() => setShowTransliteration(v => !v)}
                    aria-pressed={showTransliteration}
                    data-bingo-transliteration-toggle="1"
                    className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors focus:ring-2 focus:ring-indigo-500 ${showTransliteration ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}
                  >
                    {showTransliteration ? gameMessage(t, 'glossary.transliteration_on', 'Transliteration: On') : gameMessage(t, 'glossary.transliteration_off', 'Transliteration: Off')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const next = !audioHintsEnabled;
                    setAudioHintsEnabled(next);
                    if (!next && typeof window !== 'undefined') window.AlloSpeechPlayer?.stop?.();
                  }}
                  aria-pressed={audioHintsEnabled}
                  data-bingo-audio-hints="1"
                  className={`min-h-11 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors focus:ring-2 focus:ring-indigo-500 ${audioHintsEnabled ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}
                >
                  <Volume2 size={14} aria-hidden="true" />
                  <span>{t('a11y.read_aloud') || 'Audio hints'}</span>
                </button>
              </div>
            )}
            <div className="p-2 sm:p-6 overflow-auto custom-scrollbar bg-indigo-50 flex-grow flex items-center justify-center">
                {grid.length === 0 && <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">{gameMessage(t, 'games.bingo.empty', 'Add glossary terms to create a Bingo card.')}</p>}
                <div role="group" aria-label={t('bingo.student_title')} className="grid grid-cols-5 gap-2 w-full aspect-square max-w-[600px]">
                    {grid.map((row, r) => (
                        row.map((cell, c) => {
                            const key = `${r}-${c}`;
                            const isMarked = marks.has(key);
                            const cellContent = (
                                <>
                                    {showImages && cell.imageUrl && (
                                        <img src={cell.imageUrl} alt="" aria-hidden="true" className={`w-8 h-8 sm:w-10 sm:h-10 object-contain rounded mb-0.5 ${isMarked && cell.type !== 'free' ? 'opacity-100' : ''}`} />
                                    )}
                                    {cell.targetLang ? (
                                        <span className="w-full flex flex-col items-center gap-0.5">
                                          <bdi dir={cell.isRtl ? 'rtl' : 'ltr'} lang={gameBcp47(cell.targetLang)} data-bingo-target-term={cell.targetLang} style={{ overflowWrap: 'anywhere' }} className={`w-full text-xs sm:text-sm font-bold leading-tight break-words ${isMarked && cell.type !== 'free' ? 'opacity-100' : ''}`}>
                                            {showVowelMarks ? cell.text : matchingStripVowelMarks(cell.text)}
                                          </bdi>
                                          {showTransliteration && cell.transliteration && (
                                            <span dir="ltr" data-bingo-transliteration={cell.targetLang} className="text-[10px] font-semibold text-indigo-700 leading-tight">
                                              {cell.transliteration}
                                            </span>
                                          )}
                                        </span>
                                    ) : (
                                        <span style={{ overflowWrap: 'anywhere' }} className={`w-full text-xs font-bold leading-tight break-words ${isMarked && cell.type !== 'free' ? 'opacity-100' : ''}`}>
                                            {cell.text}
                                        </span>
                                    )}
                                    {isMarked && (
                                        <span className="absolute top-1 right-1 flex items-center justify-center z-10 pointer-events-none" aria-hidden="true">
                                            {cell.type === 'free' ? (
                                                <Star size={32} className="text-yellow-500 fill-yellow-400 drop-shadow-sm motion-safe:animate-in motion-reduce:animate-none motion-safe:zoom-in motion-safe:duration-300" />
                                            ) : (
                                                <span className="w-4 h-4 rounded-full bg-indigo-700 text-white flex items-center justify-center text-xs font-black">✓</span>
                                            )}
                                        </span>
                                    )}
                                </>
                            );
                            const cellClasses = `relative min-w-11 min-h-11 border-2 rounded-lg flex flex-col items-center justify-center text-center p-1 select-none shadow-sm ${cell.type === 'free' ? 'cursor-default bg-indigo-200 border-indigo-400 text-indigo-800 font-black' : `cursor-pointer focus:ring-4 focus:ring-indigo-600 focus:ring-offset-2 ${isMarked ? 'bg-indigo-50 border-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'}`}`;
                            if (cell.type === 'free') {
                                return <div key={key} data-bingo-cell="free" className={cellClasses}>{cellContent}</div>;
                            }
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    data-bingo-cell={isMarked ? 'marked' : 'unmarked'}
                                    onClick={() => toggleCell(r, c)}
                                    aria-label={`${cell.text}${isMarked ? ' (marked)' : ' (unmarked)'}`}
                                    aria-pressed={isMarked}
                                    className={cellClasses}
                                >
                                    {cellContent}
                                </button>
                            );
                        })
                    ))}
                </div>
            </div>
            {isWon && (
                <div role="status" className="p-4 bg-green-100 border-t border-green-200 text-center motion-safe:animate-in motion-reduce:animate-none motion-safe:slide-in-from-bottom-4 motion-safe:duration-300">
                    <h3 className="text-2xl font-black text-green-700 motion-safe:animate-bounce">{t('bingo.win_header')}</h3>
                    <p className="text-green-800 text-sm">{t('bingo.win_message')}</p>
                </div>
            )}
        </div>
    </div>
  );
});
// onGameComplete added 2026-07-27: this game never reported a completion, so the
// 'wordScramble' ledger key stayed permanently empty and the directions composer's
// "+ Word Scramble" goal could never tick. Every other game already reported.
const WordScrambleGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, baseLanguage }) => {
  const { t, appliedUiLanguage, currentUiLanguage } = useContext(LanguageContext) || { t: k => k };
  const uiLang = appliedUiLanguage || currentUiLanguage || '';
  const baseLang = useMemo(() => gameResolveBaseLanguage(data, baseLanguage), [data, baseLanguage]);
  const [gameItems, setGameItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scrambled, setScrambled] = useState('');
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState('idle');
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [results, setResults] = useState([]);
  const [announcement, setAnnouncement] = useState('');
  const [isPracticeRound, setIsPracticeRound] = useState(false);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const availableLangs = useMemo(() => {
    const langs = [];
    const seen = new Set();
    if (Array.isArray(data)) {
      data.forEach(item => {
        if (!item || !item.translations || typeof item.translations !== 'object') return;
        Object.keys(item.translations).forEach(lang => {
          if (seen.has(lang) || gameSameLanguage(lang, baseLang)) return;
          const parsed = gameGlossaryTranslationParts(item.translations[lang]);
          if (parsed.term) {
            const script = gameScriptOf(parsed.term);
            const letters = (script === 'hebrew' || script === 'arabic')
              ? gameNormalizeGridLetters(parsed.term, script)
              : gameWordLetters(parsed.term);
            if (gameGraphemes(letters).length >= gameMinGridLength(script) && canScrambleWord(letters)) {
              seen.add(lang);
              langs.push(lang);
            }
          }
        });
      });
    }
    return langs;
  }, [data, baseLang]);
  const uiMatchedLang = useMemo(() => gameMatchUiLanguage(availableLangs, baseLang, uiLang), [availableLangs, baseLang, uiLang]);
  const userPickedLangRef = useRef(false);
  const [scrambleLang, setScrambleLang] = useState(() => uiMatchedLang || baseLang);
  const activeLang = (!gameSameLanguage(scrambleLang, baseLang) && availableLangs.includes(scrambleLang)) ? scrambleLang : baseLang;
  const isTargetLang = !gameSameLanguage(activeLang, baseLang);
  useEffect(() => {
    if (!gameSameLanguage(scrambleLang, baseLang) && !availableLangs.includes(scrambleLang)) setScrambleLang(uiMatchedLang || baseLang);
    else if (!userPickedLangRef.current && uiMatchedLang && gameSameLanguage(scrambleLang, baseLang)) setScrambleLang(uiMatchedLang);
  }, [scrambleLang, availableLangs, baseLang, uiMatchedLang]);
  const originalItemsRef = useRef([]);
  const vocabulary = useVocabularyProgress();
  const hadMistakeRef = useRef(false);
  const scrambleDialogRef = useRef(null);
  const scrambleInputRef = useRef(null);
  const pendingWordFocus = useRef(false);
  React.useLayoutEffect(() => {
      if (!pendingWordFocus.current) return;
      pendingWordFocus.current = false;
      if (!isGameOver) scrambleInputRef.current?.focus();
  }, [gameItems, currentIndex, isGameOver]);
  const scrambleTimerRef = useRef(null);
  const roundLockedRef = useRef(false);
  useEffect(() => () => clearTimeout(scrambleTimerRef.current), []);
  // Eligibility is judged on the term's LETTERS. An emoji is not a letter, so
  // a term like "🌊 Erosion" counts its seven letters, not its eight
  // characters, and a term that is nothing but an emoji is correctly excluded.
  const scrambleItems = React.useMemo(() => (Array.isArray(data) ? data : [])
    .map(item => {
      if (!item || !item.term) return null;
      const parts = gameTermParts(item.term);
      if (!isTargetLang) {
        if (gameGraphemes(parts.letters).length <= 2) return null;
        if (!canScrambleWord(parts.letters)) return null;
        // parts.emoji is the LEGACY path: an emoji the model smuggled into the term
        // string itself. The glossary schema now has a real `emoji` field
        // (generate_dispatcher_source.jsx), so fall through to it when the term is
        // clean, or the decoration disappears the moment the model behaves.
        const enScript = gameScriptOf(parts.letters);
        return { display: parts.display, letters: parts.letters, emoji: parts.emoji || item.emoji || '', def: item.def, isRtl: gameScriptIsRtl(enScript), script: enScript, nativeTerm: '', transliteration: '' };
      }
      const parsed = gameGlossaryTranslationParts(item.translations ? item.translations[activeLang] : null);
      if (!parsed.term) return null;
      const script = gameScriptOf(parsed.term);
      const targetLetters = (script === 'hebrew' || script === 'arabic')
        ? gameNormalizeGridLetters(parsed.term, script)
        : gameWordLetters(parsed.term);
      if (gameGraphemes(targetLetters).length < gameMinGridLength(script)) return null;
      if (!canScrambleWord(targetLetters)) return null;
      return {
        display: parsed.term,
        letters: targetLetters,
        emoji: parts.emoji || item.emoji || '',
        def: item.def,
        isRtl: gameScriptIsRtl(script),
        script,
        nativeTerm: parsed.term,
        transliteration: parsed.transliteration || ''
      };
    })
    .filter(Boolean), [data, activeLang, isTargetLang]);
  const hasAnyTransliteration = useMemo(() => isTargetLang && scrambleItems.some(it => !!it.transliteration), [isTargetLang, scrambleItems]);
  const eligibleTermCount = scrambleItems.length;
  useGameDialogFocus(scrambleDialogRef, scrambleInputRef, onClose);
  useEffect(() => {
    clearTimeout(scrambleTimerRef.current);
    roundLockedRef.current = false;
    const items = scrambleItems.slice();
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
    originalItemsRef.current = items;
    vocabulary.reset();
    hadMistakeRef.current = false;
    setIsPracticeRound(false);
    setGameItems(items);
    setCurrentIndex(0);
    setScore(0);
    setIsGameOver(false);
    setResults([]);
    setFeedback('idle');
    setGuess('');
    setHintLevel(0);
    if (items.length > 0) {
        setScrambled(scrambleWord(items[0].letters));
    }
  }, [scrambleItems]);
  // Report the completion once per playthrough. Fired from an effect rather than
  // inline in nextRound because `results` is set in the same tick and would still
  // be stale there — and never from inside a setState updater, which React may
  // replay. The ref re-arms when the student plays again.
  const scrambleCompleteFiredRef = useRef(false);
  useEffect(() => {
      if (!isGameOver) { scrambleCompleteFiredRef.current = false; return; }
      if (scrambleCompleteFiredRef.current || !gameItems.length || results.length !== gameItems.length) return;
      scrambleCompleteFiredRef.current = true;
      const correctCount = results.filter(r => r.correct).length;
      const totalItems = gameItems.length;
      const { progress, newPoints } = vocabulary.check(originalItemsRef.current.length, results.map(result => ({
          item: gameItems[result.itemIndex], attempted: result.attempted, correct: result.correct,
          supported: result.needsPractice, points: result.points
      })));
      if (newPoints > 0 && onScoreUpdate) onScoreUpdate(newPoints, "Word Scramble Complete");
      if (onGameComplete) onGameComplete('wordScramble', {
          score, correctCount, totalItems, isPerfect: correctCount === totalItems, roundProgress: progress
      });
  }, [isGameOver, results, gameItems, score, onGameComplete, onScoreUpdate]);
  const practiceItems = results.filter(result => !result.correct || result.needsPractice).map(result => gameItems[result.itemIndex]).filter(Boolean);
  const startScrambleRound = (items, practice = false) => {
      if (!practice) vocabulary.reset();
      setGameItems(items.slice());
      setIsPracticeRound(practice);
      hadMistakeRef.current = false;
      setAnnouncement(practice ? gameMessage(t, 'games.review.practice_round', 'Practice round') : gameMessage(t, 'games.review.full_round', 'Full round restarted'));
      clearTimeout(scrambleTimerRef.current);
      roundLockedRef.current = false;
      setIsGameOver(false); setResults([]); setCurrentIndex(0); setScore(0); setGuess(''); setFeedback('idle'); setHintLevel(0);
      if (items.length > 0) { setScrambled(scrambleWord(items[0].letters)); pendingWordFocus.current = true; }
      else setScrambled('');
  };
  const resetScrambleGame = () => startScrambleRound(originalItemsRef.current);
  const nextRound = () => {
      clearTimeout(scrambleTimerRef.current);
      if (currentIndex < gameItems.length - 1) {
          const nextIdx = currentIndex + 1;
          roundLockedRef.current = false;
          hadMistakeRef.current = false;
          setCurrentIndex(nextIdx);
          setScrambled(scrambleWord(gameItems[nextIdx].letters));
          setGuess('');
          setFeedback('idle');
          setHintLevel(0);
          setAnnouncement(t('games.scramble.progress', { current: nextIdx + 1, total: gameItems.length }));
          pendingWordFocus.current = true;
      } else {
          setIsGameOver(true);
          setAnnouncement('');
      }
  };
  const handleCheck = () => {
      if (roundLockedRef.current || isGameOver || !guess.trim()) return;
      clearTimeout(scrambleTimerRef.current);
      const currentItem = gameItems[currentIndex];
      if (!currentItem) return;
      const target = gameFoldAnswer(currentItem.letters);
      const userGuess = gameFoldAnswer(guess);
      if (target && userGuess === target) {
          roundLockedRef.current = true;
          if (playSound) playSound('correct');
          setFeedback('correct');
          setAnnouncement(t('games.scramble.correct') || 'Correct');
          const needsPractice = hintLevel > 0 || hadMistakeRef.current;
          const points = Math.max(0, 10 - hintLevel * 3);
          setResults(prev => [...prev, { term: currentItem.display, def: currentItem.def, correct: true, itemIndex: currentIndex, needsPractice, usedHint: hintLevel > 0, points }]);
          const newScore = score + points;
          setScore(newScore);
          scrambleTimerRef.current = setTimeout(() => {
              nextRound();
          }, 1000);
      } else {
          if (playSound) playSound('incorrect');
          hadMistakeRef.current = true;
          setFeedback('incorrect');
          setAnnouncement(t('games.scramble.incorrect') || 'Incorrect. Try again.');
          scrambleTimerRef.current = setTimeout(() => setFeedback('idle'), 800);
      }
  };
  const handleSkip = () => {
      if (roundLockedRef.current || isGameOver) return;
      roundLockedRef.current = true;
      clearTimeout(scrambleTimerRef.current);
      const currentItem = gameItems[currentIndex];
      if (currentItem) {
          const attempted = hadMistakeRef.current;
          setResults(prev => [...prev, { term: currentItem.display, def: currentItem.def, correct: false, itemIndex: currentIndex, needsPractice: true, attempted }]);
          setAnnouncement(`${currentItem.display}. ${t('common.skip')}`);
      }
      nextRound();
  };
  const useHint = () => {
      if (roundLockedRef.current || isGameOver) return;
      const currentItem = gameItems[currentIndex];
      if (!currentItem) return;
      const cells = gameGraphemes(currentItem.letters);
      const maxHints = Math.max(1, cells.length - 1);
      if (hintLevel >= maxHints) return;
      setHintLevel(h => h + 1);
      setAnnouncement(`${t('games.scramble.hint_label')}: ${cells.slice(0, hintLevel + 1).join('')}`);
      // Hints reduce this word's award, never points earned on earlier words.
      if (playSound) playSound('click');
  };
  const hintCells = gameItems[currentIndex] ? gameGraphemes(gameItems[currentIndex].letters) : [];
  const hintText = hintLevel > 0 && hintCells.length
      ? hintCells.slice(0, hintLevel).join('') + '_ '.repeat(Math.max(0, hintCells.length - hintLevel)).trim()
      : null;
  const practiceOnly = isPracticeRound && vocabulary.isSolved(gameItems[currentIndex]);
  const scrambledTiles = gameGraphemes(scrambled);
  const usedTileIndices = (() => {
      const used = new Set();
      const typed = gameGraphemes(gameFoldAnswer(guess));
      typed.forEach(ch => {
          const matchIdx = scrambledTiles.findIndex((tile, idx) => !used.has(idx) && gameFoldAnswer(tile) === ch);
          if (matchIdx >= 0) used.add(matchIdx);
      });
      return used;
  })();
  const handleTileTap = (char) => {
      if (roundLockedRef.current || isGameOver || feedback === 'correct') return;
      if (playSound) playSound('click');
      setGuess(prev => prev + char);
      scrambleInputRef.current?.focus();
  };
  return (
    <div ref={scrambleDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="word-scramble-title" className="fixed inset-0 z-[260] bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4 motion-safe:animate-in motion-reduce:animate-none motion-safe:zoom-in-95">
        <div data-scramble-sheet className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col relative max-h-[95vh] overflow-y-auto p-4 sm:p-8 text-center border-4 border-indigo-500">
            <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
            <div data-gm-end="4" className="absolute top-4 end-4 flex items-center gap-2 z-10">
                <GameThemeToggle showReadingSettings={false} variant="surface" />
                <GameReadingSettingsButton className="text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 focus-visible:ring-indigo-600" />
                <button
                    type="button"
                    onClick={onClose}
                    className="min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                    aria-label={t('common.close')}
                >
                    <X size={24} aria-hidden="true" />
                </button>
            </div>
            <div data-scramble-heading className={isGameOver ? "sr-only" : "mb-6 pt-8 sm:pt-0"}>
                <div data-scramble-decoration className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600">
                    <Type size={32} aria-hidden="true" />
                </div>
                <h2 id="word-scramble-title" className="text-3xl font-black text-indigo-900 mb-2">{t('games.scramble.title')}</h2>
                <p className="text-slate-600 font-medium">{t('games.scramble.subtitle')}</p>
                {availableLangs.length > 0 && !isGameOver && (
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                        <label htmlFor="scramble-lang-select" className="text-xs font-bold text-slate-600">
                            {gameMessage(t, 'games.scramble.language_label', 'Word Language')}:
                        </label>
                        <select
                            id="scramble-lang-select"
                            data-scramble-lang-select="1"
                            value={activeLang}
                            onChange={(e) => { userPickedLangRef.current = true; setScrambleLang(e.target.value); }}
                            className="min-h-9 px-3 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                            aria-label={gameMessage(t, 'games.scramble.language_label', 'Word Language')}
                        >
                            <option value={baseLang}>{gameLanguageLabel(t, baseLang)}</option>
                            {availableLangs.map(lang => <option key={lang} value={lang}>{gameLanguageLabel(t, lang)}</option>)}
                        </select>
                        {isTargetLang && hasAnyTransliteration && (
                            <button
                                type="button"
                                data-scramble-translit-toggle="1"
                                aria-pressed={showTransliteration}
                                onClick={() => setShowTransliteration(v => !v)}
                                className={`min-h-9 px-3 py-1 rounded-lg text-xs font-bold border transition-colors focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 ${showTransliteration ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}
                            >
                                {showTransliteration
                                    ? gameMessage(t, 'glossary.transliteration_on', 'Transliteration: On')
                                    : gameMessage(t, 'glossary.transliteration_off', 'Transliteration: Off')}
                            </button>
                        )}
                    </div>
                )}
                {isPracticeRound && <p className="mt-2 text-sm font-bold text-amber-800" data-game-practice-round>{gameMessage(t, 'games.review.practice_round', 'Practice round')} · <bdi dir="ltr">{gameItems.length}/{originalItemsRef.current.length}</bdi> {gameMessage(t, 'games.review.words', 'words')}</p>}
            </div>
            <div data-scramble-finished={isGameOver || undefined} className="flex-grow shrink-0 min-w-0 flex flex-col items-center justify-center min-h-[300px] bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 p-3 sm:p-6 gap-4 sm:gap-6">
                {isGameOver ? (
                    <div className="w-full min-w-0 text-center motion-safe:animate-in motion-reduce:animate-none motion-safe:zoom-in">
                        {results.length > 0 && results.every(r => r.correct) && !useReducedMotion() && <ConfettiExplosion />}
                        <GameReviewScreen
                          score={score}
                          vocabulary={vocabulary.summary}
                          title={t('games.scramble.title')}
                          items={results.map(r => ({ label: r.term, detail: r.def, status: r.correct ? 'correct' : 'unanswered', note: !r.correct ? gameMessage(t, 'games.review.skipped', 'Skipped') : r.usedHint ? gameMessage(t, 'games.review.hint_used', 'Solved with a hint') : r.needsPractice ? gameMessage(t, 'games.review.another_try', 'Solved after another try') : undefined }))}
                          onPlayAgain={resetScrambleGame}
                          playAgainLabel={isPracticeRound ? gameMessage(t, 'games.scramble.restart_all', 'Restart all words') : undefined}
                          onPractice={() => startScrambleRound(practiceItems, true)}
                          practiceCount={practiceItems.length}
                          focusOnMount
                          onClose={onClose}
                          t={t}
                        />
                    </div>
                ) : eligibleTermCount === 0 ? (
                    <div role="status" className="max-w-md rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900"><p className="font-bold">{t('games.scramble.empty_title') || 'No terms are available for Word Scramble.'}</p><p className="mt-1 text-sm">{t('games.scramble.empty_body') || 'Add a glossary term with at least three letters, not counting emoji or punctuation, then try again.'}</p></div>
                ) : gameItems.length > 0 ? (
                    <>
                        <div className="w-full space-y-2">
                            <div className="flex items-center justify-between w-full px-4 border-b border-slate-200 pb-2">
                                 <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{t('games.scramble.progress', { current: currentIndex + 1, total: gameItems.length })}</span>
                                 <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold text-sm">{t('flashcards.score_label')} {isPracticeRound ? (vocabulary.summary?.points || 0) + results.reduce((sum, result) => sum + (result.correct && !vocabulary.isSolved(gameItems[result.itemIndex]) ? result.points : 0), 0) : score}</div>
                            </div>
                            <progress aria-label={gameMessage(t, 'games.scramble.progress_label', 'Words completed')} max={gameItems.length} value={results.length} className="w-full h-2 accent-indigo-600" />
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-400 shadow-sm max-w-lg w-full">
                            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1 justify-center"><Search size={12} aria-hidden="true"/> {t('games.scramble.hint_label')}</h4>
                            <div className="flex items-center justify-center gap-2">
                                {gameItems[currentIndex].emoji && (
                                  <span className="text-2xl shrink-0" aria-hidden="true">{gameItems[currentIndex].emoji}</span>
                                )}
                                <p className="text-lg font-medium text-slate-700 leading-relaxed">"{gameItems[currentIndex].def}"</p>
                                <SpeakButton text={gameItems[currentIndex].def} language={baseLang !== 'English' ? baseLang : ''} />
                            </div>
                            {isTargetLang && (
                                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                                    {showTransliteration && gameItems[currentIndex].transliteration && (
                                        <span data-scramble-transliteration={activeLang} dir="ltr" className="inline-block px-3 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-800">
                                            {gameItems[currentIndex].transliteration}
                                        </span>
                                    )}
                                    {gameItems[currentIndex].nativeTerm && (
                                        <button
                                            type="button"
                                            data-scramble-audio-hint="1"
                                            onClick={() => {
                                                const txt = gameItems[currentIndex].nativeTerm;
                                                if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
                                                    Promise.resolve(window.AlloSpeechPlayer.speak(txt, { language: activeLang })).catch(() => {});
                                                }
                                            }}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 border border-slate-300 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                                            aria-label={`${gameMessage(t, 'common.listen', 'Listen')} (${activeLang})`}
                                        >
                                            <Volume2 size={13} aria-hidden="true" /> {activeLang}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                        <div dir={gameItems[currentIndex]?.isRtl ? 'rtl' : 'ltr'} lang={gameBcp47(activeLang)} data-scramble-lang={activeLang} className="flex flex-wrap justify-center gap-2" role="group" aria-label={gameMessage(t, 'games.scramble.tiles_aria', 'Scrambled letters — tap a letter or type below')}>
                            {scrambledTiles.map((char, idx) => {
                                const isUsed = usedTileIndices.has(idx);
                                return (
                                <button
                                    key={`${currentIndex}-${idx}`}
                                    type="button"
                                    data-scramble-tile="true"
                                    data-scramble-tile-used={isUsed ? 'true' : undefined}
                                    disabled={feedback === 'correct'}
                                    onClick={() => handleTileTap(char)}
                                    aria-label={gameMessage(t, 'games.scramble.add_letter_aria', 'Add letter') + ': ' + char}
                                    className={`min-w-12 min-h-12 w-12 h-12 sm:w-16 sm:h-16 bg-white border-2 border-b-4 border-indigo-300 rounded-lg flex items-center justify-center text-2xl sm:text-4xl font-black text-indigo-900 shadow-sm ${!isTargetLang && gameItems[currentIndex]?.script === 'latin' ? 'uppercase' : ''} cursor-pointer hover:bg-indigo-50 focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 transition-all motion-safe:animate-in motion-reduce:animate-none motion-safe:zoom-in ${isUsed ? 'opacity-45 scale-95' : ''}`}
                                    style={{ animationDelay: `${idx * 50}ms` }}
                                >
                                    {char}
                                </button>
                                );
                            })}
                        </div>
                        <p className="text-xs text-slate-600">
                          {practiceOnly ? gameMessage(t, 'games.progress.practice_only', 'You already solved this word. Try it again without extra points.') : <>
                                   {gameMessage(t, 'games.scramble.word_points', 'Points available for this word')}: <strong>{Math.max(0, 10 - hintLevel * 3)}</strong>
                          {' · '}{gameMessage(t, 'games.scramble.hint_cost_note', 'Each hint reduces this word by 3 points, down to 0.')}
                               </>}
                        </p>
                        {hintText && (
                            <div dir={gameItems[currentIndex]?.isRtl ? 'rtl' : 'ltr'} className={`bg-amber-50 border-2 border-amber-300 text-amber-900 px-4 py-2 rounded-xl text-xl font-bold motion-safe:animate-in motion-reduce:animate-none motion-safe:fade-in ${!isTargetLang && gameItems[currentIndex]?.script === 'latin' ? 'font-mono tracking-[0.3em]' : ''}`}>
                                {hintText}
                            </div>
                        )}
                        <div className="flex flex-col gap-3 w-full max-w-xs motion-safe:animate-in motion-reduce:animate-none motion-safe:slide-in-from-bottom-4 motion-safe:fade-in">
                            <div className="relative flex items-center gap-2">
                                <input
                                    ref={scrambleInputRef}
                                    type="text"
                                    dir={gameItems[currentIndex]?.isRtl ? 'rtl' : 'ltr'}
                                    lang={gameBcp47(activeLang)}
                                    data-scramble-input="true"
                                    data-scramble-feedback={feedback}
                                    value={guess}
                                    onChange={(e) => setGuess(e.target.value)}
                                    onKeyDown={(e) => { if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter') handleCheck(); }}
                                    className={`w-full text-center text-2xl font-black p-3 rounded-xl border-4 focus:ring-2 focus:ring-indigo-400 transition-all ${!isTargetLang && gameItems[currentIndex]?.script === 'latin' ? 'uppercase tracking-widest' : ''} ${
                                        feedback === 'correct' ? 'border-green-500 bg-green-50 text-green-800' :
                                        feedback === 'incorrect' ? 'border-red-400 bg-red-50 text-red-800 motion-safe:animate-shake' :
                                        'border-indigo-200 focus:border-indigo-400 text-indigo-900 bg-white'
                                    }`}
                                    placeholder={t('games.scramble.input_placeholder')}
                                    disabled={feedback === 'correct'}
                                    aria-label={t('games.scramble.input_placeholder')}
                                />
                                {guess && feedback !== 'correct' && (
                                    <button
                                        type="button"
                                        data-scramble-clear="true"
                                        onClick={() => { setGuess(''); scrambleInputRef.current?.focus(); }}
                                        aria-label={gameMessage(t, 'common.clear', 'Clear')}
                                        title={gameMessage(t, 'common.clear', 'Clear')}
                                        className="min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                                    >
                                        <X size={18} aria-hidden="true" />
                                    </button>
                                )}
                            </div>
                            <p role="status" className="min-h-6 text-sm font-bold text-slate-700">{feedback === 'correct' ? gameMessage(t, 'games.scramble.correct', 'Correct!') : feedback === 'incorrect' ? gameMessage(t, 'games.scramble.incorrect', 'Try again. Use the clue or ask for a hint.') : ''}</p>
                            <div className="flex flex-wrap gap-2 w-full" data-scramble-actions>
                                <button type="button" disabled={feedback === 'correct' || hintLevel >= Math.max(1, hintCells.length - 1)} onClick={useHint} className="flex-1 py-3 rounded-xl font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors flex items-center justify-center gap-1 focus:ring-2 focus:ring-amber-600 focus:ring-offset-2" aria-label={t('games.scramble.get_hint_aria') || 'Get a hint'}>
                                    <HelpCircle size={14} aria-hidden="true"/> {t('games.scramble.hint_button') || 'Hint'}
                                </button>
                                <button type="button" data-help-ignore="true"
                                    aria-label={t('common.skip')}
                                    data-help-key="wizard_skip_btn"
                    onClick={handleSkip}
                                    disabled={feedback === 'correct'}
                                    className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                                >
                                    {t('games.scramble.skip')}
                                </button>
                                <button type="button"
                                    onClick={handleCheck}
                                    disabled={feedback === 'correct' || !guess.trim()}
                                    className="flex-[2] py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg hover:shadow-indigo-500/30 transition-all motion-safe:active:scale-95 focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                                >
                                    {t('games.scramble.submit')}
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <p className="text-slate-600 italic">{t('games.scramble.loading')}</p>
                )}
            </div>
        </div>
    </div>
  );
});

// Fill the Gap: put each glossary word back into a sentence from the passage.
// Items arrive prepared by the glossary view: { term, sentence, parts, forms },
// where parts.length === forms.length + 1 and each blank sits between parts.
// The blank is a fixed width, so it never gives away the word's length or letters.
const FILL_GAP_ROUND_SIZE = 10;
const FillTheGapGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, baseLanguage }) => {
  const { t, appliedUiLanguage, currentUiLanguage } = useContext(LanguageContext) || { t: k => k };
  const uiLang = appliedUiLanguage || currentUiLanguage || '';
  const baseLang = useMemo(() => gameResolveBaseLanguage(data, baseLanguage), [data, baseLanguage]);
  const message = (key, fallback, params) => {
    let text = String(gameMessage(t, 'games.fill_gap.' + key, fallback));
    Object.keys(params || {}).forEach(name => { text = text.split('{' + name + '}').join(String(params[name])); });
    return text;
  };
  const dialogRef = useRef(null), closeRef = useRef(null), promptRef = useRef(null), nextRef = useRef(null), summaryRef = useRef(null);
  const callbacksRef = useRef({});
  callbacksRef.current = { onScoreUpdate, onGameComplete, playSound };
  const reportedRef = useRef(false);
  const availablePeekLangs = useMemo(() => {
    const langs = [];
    const seen = new Set();
    if (Array.isArray(data)) {
      data.forEach(item => {
        if (!item || !item.translations || typeof item.translations !== 'object') return;
        Object.keys(item.translations).forEach(lang => {
          if (seen.has(lang) || gameSameLanguage(lang, baseLang)) return;
          const parsed = gameGlossaryTranslationParts(item.translations[lang]);
          if (parsed.term) {
            seen.add(lang);
            langs.push(lang);
          }
        });
      });
    }
    return langs;
  }, [data, baseLang]);
  const uiMatchedPeekLang = useMemo(() => gameMatchUiLanguage(availablePeekLangs, baseLang, uiLang), [availablePeekLangs, baseLang, uiLang]);
  const userPickedPeekRef = useRef(false);
  const [peekLang, setPeekLang] = useState(() => uiMatchedPeekLang || '');
  const activePeekLang = peekLang && availablePeekLangs.includes(peekLang) ? peekLang : '';
  useEffect(() => {
    if (peekLang && !availablePeekLangs.includes(peekLang)) setPeekLang(uiMatchedPeekLang || '');
    else if (!userPickedPeekRef.current && uiMatchedPeekLang && !peekLang) setPeekLang(uiMatchedPeekLang);
  }, [peekLang, availablePeekLangs, uiMatchedPeekLang]);
  const peekByTerm = useMemo(() => {
    const map = new Map();
    if (!activePeekLang || !Array.isArray(data)) return map;
    data.forEach(item => {
      if (!item || typeof item.term !== 'string') return;
      const parsed = gameGlossaryTranslationParts(item.translations ? item.translations[activePeekLang] : null);
      if (parsed.term) {
        map.set(item.term.trim().toLowerCase(), {
          term: parsed.term,
          transliteration: parsed.transliteration || '',
          isRtl: gameScriptIsRtl(gameScriptOf(parsed.term))
        });
      }
    });
    return map;
  }, [data, activePeekLang]);
  const dataKey = JSON.stringify((Array.isArray(data) ? data : [])
    .filter(item => item && typeof item.term === 'string' && item.term.trim() && Array.isArray(item.parts) && Array.isArray(item.forms) && item.forms.length > 0 && item.parts.length === item.forms.length + 1)
    .map(item => ({ term: item.term.trim(), sentence: String(item.sentence || ''), parts: item.parts.map(String), forms: item.forms.map(String) })));
  const items = useMemo(() => JSON.parse(dataKey, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }), [dataKey]);
  const mix = values => {
    const shuffled = values.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };
  const [rounds, setRounds] = useState([]), [bank, setBank] = useState([]);
  const [index, setIndex] = useState(0), [results, setResults] = useState([]);
  const [misses, setMisses] = useState([]), [phase, setPhase] = useState('question');
  const [feedback, setFeedback] = useState(''), [version, setVersion] = useState(0);
  const start = () => {
    const picked = mix(items).slice(0, FILL_GAP_ROUND_SIZE);
    reportedRef.current = false;
    setRounds(picked); setBank(mix([...new Set(picked.map(item => item.term))]));
    setIndex(0); setResults([]); setMisses([]); setPhase('question'); setFeedback(''); setVersion(value => value + 1);
  };
  useEffect(() => { start(); }, [dataKey]);
  useGameDialogFocus(dialogRef, closeRef, onClose);
  useEffect(() => {
    if (!version) return;
    if (phase === 'complete') summaryRef.current?.focus();
    else if (phase === 'answered') nextRef.current?.focus();
    else promptRef.current?.focus();
  }, [phase, index, version]);
  const current = rounds[index];
  const correctCount = results.filter(result => result.correct).length;
  const score = results.reduce((total, result) => total + (result.correct ? (result.misses ? 5 : 10) : 0), 0);
  useEffect(() => {
    if (phase !== 'complete' || reportedRef.current || !rounds.length) return;
    reportedRef.current = true;
    callbacksRef.current.onScoreUpdate?.(score, 'Fill the Gap Complete');
    callbacksRef.current.onGameComplete?.('fillTheGap', {
      score, correctCount, correctPlacements: correctCount,
      totalItems: rounds.length, isPerfect: correctCount === rounds.length && results.every(result => !result.misses),
    });
  }, [phase, rounds.length, score, correctCount, results]);
  const fullSentence = item => item.parts.reduce((text, part, i) => text + part + (i < item.forms.length ? item.forms[i] : ''), '');
  const spokenSentence = item => item.parts.reduce((text, part, i) => text + part + (i < item.forms.length ? ' ' + message('blank', 'blank') + ' ' : ''), '');
  const choose = term => {
    if (phase !== 'question' || !current || misses.includes(term)) return;
    if (term.toLowerCase() === current.term.toLowerCase()) {
      callbacksRef.current.playSound?.('correct');
      setResults(previous => [...previous, { term: current.term, sentence: fullSentence(current), correct: true, misses: misses.length }]);
      setPhase('answered');
      setFeedback(message('correct', 'Correct! {sentence}', { sentence: fullSentence(current) }));
    } else {
      callbacksRef.current.playSound?.('incorrect');
      const nextMisses = [...misses, term];
      setMisses(nextMisses);
      setFeedback(nextMisses.length >= 2
        ? message('try_again_show', 'Not quite. Try again, or choose Show answer.')
        : message('try_again', 'Not quite. Try again.'));
    }
  };
  const showAnswer = () => {
    if (phase !== 'question' || !current || misses.length < 2) return;
    setResults(previous => [...previous, { term: current.term, sentence: fullSentence(current), correct: false, misses: misses.length, revealed: true }]);
    setPhase('answered');
    setFeedback(message('answer_was', 'The answer is {term}. {sentence}', { term: current.term, sentence: fullSentence(current) }));
  };
  const next = () => {
    if (phase !== 'answered') return;
    setMisses([]); setFeedback('');
    if (index + 1 >= rounds.length) { setPhase('complete'); return; }
    setIndex(value => value + 1); setPhase('question');
  };
  const shortcutStateRef = useRef({});
  shortcutStateRef.current = { phase, current, bank, choose, next, fullSentence, spokenSentence };
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const onKeyDown = (event) => {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target && target.closest && target.closest('[data-allo-reading-settings]')) return;
      const tag = target && target.tagName ? String(target.tagName).toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) return;
      const st = shortcutStateRef.current;
      if (!st.current) return;
      if (st.phase === 'question' && /^[1-9]$/.test(event.key)) {
        const idx = Number(event.key) - 1;
        if (idx >= 0 && idx < st.bank.length) {
          event.preventDefault();
          st.choose(st.bank[idx]);
        }
        return;
      }
      if ((event.key === 'p' || event.key === 'P') && (st.phase === 'question' || st.phase === 'answered')) {
        event.preventDefault();
        speakText(st.phase === 'answered' ? st.fullSentence(st.current) : st.spokenSentence(st.current), baseLang !== 'English' ? baseLang : '');
        return;
      }
      if (st.phase === 'answered') {
        if (event.key === 'ArrowRight' || event.key === 'PageDown') {
          event.preventDefault();
          st.next();
        } else if (event.key === 'Enter' && !(target && target.closest && target.closest('button,a'))) {
          event.preventDefault();
          st.next();
        }
      }
    };
    dialog.addEventListener('keydown', onKeyDown);
    return () => dialog.removeEventListener('keydown', onKeyDown);
  }, []);
  const title = message('title', 'Fill the Gap');
  const revealed = results.filter(result => !result.correct);
  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="fill-gap-title" aria-describedby="fill-gap-instructions" data-fill-gap-game
      className="fixed inset-0 z-[260] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5">
      <div className="bg-white w-full max-w-3xl max-h-[94vh] overflow-y-auto overscroll-contain rounded-2xl shadow-2xl border border-indigo-200">
        <header data-game-header="true" className="flex flex-wrap items-start justify-between gap-3 bg-indigo-700 text-white p-4 sm:p-6 rounded-t-2xl">
          <div className="min-w-0 flex-1">
            <h2 id="fill-gap-title" className="text-2xl sm:text-3xl font-black break-words">{title}</h2>
            <p id="fill-gap-instructions" className="mt-2 text-sm text-indigo-100 break-words">{message('instructions', 'Read the sentence from the passage. Choose the word that fills the gap.')}</p>
          </div>
          <div className="flex flex-wrap shrink-0 gap-1"><GameThemeToggle showReadingSettings={false} /><GameReadingSettingsButton className="text-white hover:bg-indigo-600 focus-visible:ring-white focus-visible:ring-offset-indigo-700" /><button ref={closeRef} type="button" onClick={onClose} aria-label={gameMessage(t, 'common.close', 'Close')}
            className="min-w-11 min-h-11 rounded-full hover:bg-indigo-600 focus-visible:ring-2 focus-visible:ring-white"><X size={22} aria-hidden="true" className="mx-auto" /></button></div>
        </header>
        <div className="p-4 sm:p-7">
          <p role="status" aria-live="polite" aria-atomic="true" data-fill-gap-feedback className="min-h-6 mb-3 text-base font-bold text-slate-800">{feedback}</p>
          {!rounds.length ? <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900">
            {message('empty', 'Fill the Gap needs at least 3 glossary words that appear in the passage.')}
          </p> : phase === 'complete' ? <section aria-labelledby="fill-gap-summary-title" data-fill-gap-summary>
            {!useReducedMotion() && correctCount === rounds.length && <ConfettiExplosion />}
            <h3 ref={summaryRef} tabIndex={-1} id="fill-gap-summary-title" className="text-2xl font-black text-slate-900">{message('complete', 'All gaps filled!')}</h3>
            <p className="mt-3 text-lg text-slate-700" data-fill-gap-score>{message('score_line', '{correct} of {total} correct', { correct: correctCount, total: rounds.length })}</p>
            <p className="mt-1 text-sm text-slate-600">{message('points', 'Points')}: {score}</p>
            {!!revealed.length && <><p className="mt-4 text-slate-700">{message('review_prompt', 'These sentences are worth another look:')}</p>
              <ul className="mt-3 space-y-3">{revealed.map(result => <li key={result.term + result.sentence} className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-slate-800 break-words" dir="auto"><strong>{result.term}</strong> — {result.sentence}</li>)}</ul></>}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" data-help-key="fill_gap_play_again" onClick={start} className="min-h-11 rounded-lg bg-indigo-700 text-white px-4 py-3 font-bold hover:bg-indigo-800 focus-visible:ring-4 focus-visible:ring-indigo-400">{message('play_again', 'Play again')}</button>
              <button type="button" onClick={onClose} className="min-h-11 rounded-lg border border-slate-400 bg-white text-slate-800 px-4 py-3 font-bold focus-visible:ring-4 focus-visible:ring-indigo-400">{gameMessage(t, 'common.close', 'Close')}</button>
            </div>
          </section> : current && <section aria-labelledby="fill-gap-sentence">
            <div className="flex flex-wrap justify-between items-center gap-3 text-sm font-bold text-indigo-800 mb-3">
              <span id="fill-gap-position" data-fill-gap-progress>{message('progress', '{current} of {total}', { current: index + 1, total: rounds.length })}</span>
              <div className="flex flex-wrap items-center gap-3">
                {availablePeekLangs.length > 0 && (
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <span>{message('peek_language', 'Translation hint')}:</span>
                    <select
                      data-fill-gap-peek-lang="1"
                      aria-label={message('peek_language', 'Translation hint')}
                      value={activePeekLang}
                      onChange={e => { userPickedPeekRef.current = true; setPeekLang(e.target.value); }}
                      className="min-h-9 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">{gameMessage(t, 'common.off', 'Off')}</option>
                      {availablePeekLangs.map(lang => <option key={lang} value={lang}>{gameLanguageLabel(t, lang)}</option>)}
                    </select>
                  </label>
                )}
                <span>{message('points', 'Points')}: {score}</span>
              </div>
            </div>
            <progress aria-label={message('progress_label', 'Sentences completed')} max={rounds.length} value={results.length} className="w-full h-2 accent-indigo-600 mb-5" />
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 sm:p-6">
              <p ref={promptRef} tabIndex={-1} id="fill-gap-sentence" data-fill-gap-sentence aria-describedby="fill-gap-position" dir={gameScriptIsRtl(gameScriptOf(current.sentence)) ? 'rtl' : 'auto'} lang={baseLang !== 'English' ? gameBcp47(baseLang) : undefined} className="text-lg sm:text-2xl leading-loose font-semibold text-slate-900 break-words focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">
                {current.parts.map((part, i) => <React.Fragment key={i}>{part}{i < current.forms.length && (phase === 'answered'
                  ? <strong className="rounded bg-emerald-100 px-1 text-emerald-900" data-fill-gap-filled>{current.forms[i]}</strong>
                  : <span data-fill-gap-blank className="inline-block w-28 align-baseline border-b-4 border-slate-700" aria-hidden="true">{' '}</span>)}{i < current.forms.length && phase !== 'answered' && <span className="sr-only">{message('blank', 'blank')}</span>}</React.Fragment>)}
              </p>
              <div className="mt-3"><SpeakButton text={phase === 'answered' ? fullSentence(current) : spokenSentence(current)} language={baseLang !== 'English' ? baseLang : ''} /></div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3" role="group" aria-label={message('word_bank', 'Word bank')} data-fill-gap-bank>
              {bank.map((term, idx) => {
                const tried = misses.includes(term);
                const answered = phase === 'answered' && term.toLowerCase() === current.term.toLowerCase();
                const fgState = answered ? 'correct' : tried ? 'tried' : 'idle';
                const peekInfo = activePeekLang ? peekByTerm.get(term.trim().toLowerCase()) : null;
                return <button key={term} type="button" data-fill-gap-word={term} data-fg-state={fgState} aria-keyshortcuts={idx < 9 ? String(idx + 1) : undefined} disabled={phase !== 'question'} aria-disabled={tried || undefined} onClick={() => choose(term)}
                  className={'min-h-12 min-w-24 rounded-xl border-2 px-4 py-2 text-base sm:text-lg font-bold break-words focus-visible:ring-4 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 '
                    + (answered ? 'bg-emerald-50 border-emerald-600 text-emerald-900' : tried ? 'bg-rose-50 border-rose-400 text-rose-900 border-dashed' : 'bg-white border-slate-400 text-slate-800 enabled:hover:border-indigo-600 enabled:hover:bg-indigo-50')}>
                  <span dir="auto">{term}</span>
                  {peekInfo && <span data-fill-gap-peek-term={activePeekLang} dir={peekInfo.isRtl ? 'rtl' : 'ltr'} lang={gameBcp47(activePeekLang)} className="block text-xs font-semibold text-indigo-700 mt-0.5">{peekInfo.term}</span>}
                  {tried && <span className="sr-only"> {message('not_this_one', '(not this one)')}</span>}
                </button>;
              })}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {phase === 'question' && misses.length >= 2 && <button type="button" data-fill-gap-show-answer onClick={showAnswer} className="min-h-11 rounded-lg border border-slate-400 bg-white text-slate-800 px-4 py-3 font-bold focus-visible:ring-4 focus-visible:ring-indigo-500">{message('show_answer', 'Show answer')}</button>}
              {phase === 'answered' && <button ref={nextRef} type="button" data-fill-gap-next onClick={next} className="min-h-11 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white px-6 py-3 font-bold focus-visible:ring-4 focus-visible:ring-indigo-400">{index + 1 >= rounds.length ? message('see_results', 'See results') : message('next', 'Next sentence')} <span aria-hidden="true">→</span></button>}
            </div>
            <p data-fg-shortcuts="true" className="mt-4 text-xs text-slate-600">{message('shortcuts_hint', 'Keys: 1–9 choose word · P read aloud · → next')}</p>
          </section>}
        </div>
      </div>
    </div>
  );
});

// ── Vocabulary Distractor Quality Checks (ported from Packets packet_vocab_builder.js) ──
const VOCAB_STOP_WORDS = new Set((
  'a an the of to and or in on at for with by from that which who whom is are was were be been being it its as this these those your you ' +
  'they their them he she his her we our us something someone somebody thing things kind type sort way used use very can could may ' +
  'not no do does did has have had one some any such so if when where than then into out up about over'
).split(' '));

function vocabCleanLine(value) {
  return stripGameEmoji(String(value == null ? '' : value)).normalize('NFC').replace(/\s+/g, ' ').trim();
}

function vocabContentWords(value) {
  return vocabCleanLine(value)
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter(w => w && !VOCAB_STOP_WORDS.has(w))
    .map(w => (w.length > 3 ? w.replace(/(?:es|s)$/, '') : w));
}

function vocabCloseMeaning(a, b) {
  const lineA = vocabCleanLine(a).toLowerCase();
  const lineB = vocabCleanLine(b).toLowerCase();
  if (!lineA || !lineB) return false;
  if (lineA === lineB) return true;
  const x = vocabContentWords(a);
  const y = vocabContentWords(b);
  if (!x.length || !y.length) return false;
  if (x.join(' ') === y.join(' ')) return true;
  const setA = new Set(x);
  const setB = new Set(y);
  let inter = 0;
  for (const w of setA) if (setB.has(w)) inter++;
  const union = setA.size + setB.size - inter;
  const small = Math.min(setA.size, setB.size);
  return (union > 0 && inter / union >= 0.6) || (small >= 2 && inter === small);
}

function vocabHasWord(sentence, word) {
  const w = vocabCleanLine(word).toLowerCase().replace(/’/g, "'");
  if (!w) return false;
  const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  try {
    return new RegExp('(^|[^\\p{L}\\p{M}])' + esc + '(?![\\p{L}\\p{M}])', 'iu').test(String(sentence == null ? '' : sentence));
  } catch (_) {
    return new RegExp('\\b' + esc + '\\b', 'i').test(String(sentence == null ? '' : sentence));
  }
}

function vocabNamesWord(defs, word) {
  const w = vocabCleanLine(word).toLowerCase().replace(/’/g, "'");
  if (!w) return false;
  const forms = [w, w + 's', w + 'es', w + 'd', w + 'ed', w + 'ing', w.replace(/e$/, '') + 'ing'];
  return (Array.isArray(defs) ? defs : []).some(d => forms.some(f => vocabHasWord(d, f)));
}

function vocabSameFamily(a, b) {
  const x = vocabCleanLine(a).toLowerCase().replace(/’/g, "'");
  const y = vocabCleanLine(b).toLowerCase().replace(/’/g, "'");
  if (!x || !y) return false;
  if (x === y || x + 's' === y || y + 's' === x) return true;
  const short = x.length <= y.length ? x : y;
  const long = short === x ? y : x;
  return short.length >= 3 && /^[a-z]+$/.test(long) && long.indexOf(short) === 0;
}

function vocabArticleOnset(text) {
  const clean = vocabCleanLine(text).replace(/^[\s"'“”‘’([{-]+/, '');
  const first = (clean.split(/\s+/)[0] || '').replace(/[^A-Za-z'-]/g, '');
  if (!first || !/^[A-Za-z]/.test(first)) return '';
  if (/^(?:hour|honest|honor|honour|heir)\b/i.test(first)) return 'vowel';
  if (/^(?:unit|unif|unio|uniq|univ|unic|unis|use\b|used\b|user|usual|usurp|utensil|util|one\b|once\b|eu[a-z])/i.test(first)) return 'consonant';
  return /^[aeiou]/i.test(first) ? 'vowel' : 'consonant';
}

function vocabBlankArticle(stem) {
  const s = String(stem == null ? '' : stem);
  const m = /(?:^|[^\p{L}\p{M}])(an?)\s+(?:_{2,}|\[blank\]|\(\s*\))/iu.exec(s);
  return m ? m[1].toLowerCase() : '';
}

function vocabFnv32(seed) {
  const str = String(seed == null ? '' : seed);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function vocabBalancedPick(answerText, pool, count, getText, seed) {
  const wantCount = Math.min(count, pool.length);
  if (wantCount <= 0) return [];
  if (pool.length <= wantCount) return pool.slice();
  const top = pool.slice(0, 8);
  if (top.length <= wantCount) return top.slice();
  const size = vocabCleanLine(answerText).length || 1;
  const readLen = item => vocabCleanLine(getText ? getText(item) : item).length;
  if (wantCount === 3) {
    const wantShorter = vocabFnv32(seed) % 4;
    let best = null, bestScore = Infinity;
    for (let i = 0; i < top.length; i++) {
      for (let j = i + 1; j < top.length; j++) {
        for (let k = j + 1; k < top.length; k++) {
          const trio = [top[i], top[j], top[k]];
          const shorter = trio.filter(c => readLen(c) < size).length;
          const near = trio.reduce((n, c) => n + Math.abs(readLen(c) - size), 0);
          const outlierPenalty = trio.reduce((n, c) => {
            const len = readLen(c);
            return n + ((len > size * 2.2 || len < size * 0.4) ? 4000 : 0);
          }, 0);
          const score = Math.abs(shorter - wantShorter) * 1000 + outlierPenalty + (i + j + k) * 10 + near / 10;
          if (score < bestScore) { bestScore = score; best = trio; }
        }
      }
    }
    return best || top.slice(0, 3);
  }
  return top
    .map((c, idx) => ({ c, idx, diff: Math.abs(readLen(c) - size) }))
    .sort((a, b) => a.diff - b.diff || a.idx - b.idx)
    .slice(0, wantCount)
    .map(p => p.c);
}

function selectDetectiveDistractors(target, clue, candidateTerms, shuffleFn) {
  const mixFn = typeof shuffleFn === 'function' ? shuffleFn : (arr => arr.slice());
  const rawPool = (Array.isArray(candidateTerms) ? candidateTerms : []).filter(
    term => term && !clue.accepted.has(term.key) && term.key !== target.key
  );
  if (!rawPool.length) return [];

  // Hard filter: never offer a distractor whose meaning is a close-meaning paraphrase of the clue
  // (a second right answer), unless every single candidate in a tiny 2-term glossary is close.
  const nonSynonymPool = rawPool.filter(term =>
    !(Array.isArray(term.defs) && term.defs.some(d => vocabCloseMeaning(clue.def, d))) &&
    !(Array.isArray(target.defs) && Array.isArray(term.defs) && target.defs.some(td => term.defs.some(d => vocabCloseMeaning(td, d))))
  );
  const workingPool = nonSynonymPool.length > 0 ? nonSynonymPool : rawPool;
  const wantCount = Math.min(3, workingPool.length);

  const article = vocabBlankArticle(clue.def);
  const targetOnset = vocabArticleOnset(target.term);
  const targetFirst = vocabCleanLine(target.term).charAt(0);
  const targetUpper = !!targetFirst && targetFirst !== targetFirst.toLowerCase();

  const shuffled = mixFn(workingPool);
  const strictClean = [];
  const fallbackPool = [];

  for (const cand of shuffled) {
    const selfNamed = vocabNamesWord([clue.def], cand.term) || vocabNamesWord(cand.defs, target.term);
    const family = vocabSameFamily(target.term, cand.term);
    const articleMismatch = !!(article && targetOnset && vocabArticleOnset(cand.term) && vocabArticleOnset(cand.term) !== targetOnset);
    if (selfNamed || family || articleMismatch) {
      fallbackPool.push(cand);
    } else {
      strictClean.push(cand);
    }
  }

  // Prefer matching initial capitalization when enough clean distractors exist.
  const caseMatched = strictClean.filter(cand => {
    const ch = vocabCleanLine(cand.term).charAt(0);
    const isUpper = !!ch && ch !== ch.toLowerCase();
    return isUpper === targetUpper;
  });
  const caseOther = strictClean.filter(cand => !caseMatched.includes(cand));
  const rankedClean = [...caseMatched, ...caseOther];

  if (rankedClean.length >= wantCount) {
    return vocabBalancedPick(target.term, rankedClean, wantCount, c => c.term, 'detective|' + target.key + '|' + clue.key);
  }
  // Graceful small-pool fallback: keep all clean candidates and backfill up to wantCount.
  return [...rankedClean, ...fallbackPool].slice(0, wantCount);
}

// Meaning-based retrieval with deliberate feedback and a separate practice pass.
const DefinitionDetectiveGame = React.memo(({ data, onClose, onScoreUpdate, onGameComplete, playSound, baseLanguage }) => {
  const { t, appliedUiLanguage, currentUiLanguage } = useContext(LanguageContext) || { t: k => k };
  const uiLang = appliedUiLanguage || currentUiLanguage || '';
  const baseLang = useMemo(() => gameResolveBaseLanguage(data, baseLanguage), [data, baseLanguage]);
  const message = (key, fallback) => gameMessage(t, 'games.detective.' + key, fallback);
  const dialogRef = useRef(null), closeRef = useRef(null), nextRef = useRef(null), promptRef = useRef(null), feedbackRef = useRef(null);
  const lockedRef = useRef(false), reportedRef = useRef(false);
  const callbacksRef = useRef({});
  callbacksRef.current = { onScoreUpdate, onGameComplete, playSound };
  const availableLangs = useMemo(() => {
    const langs = [];
    const seen = new Set();
    if (Array.isArray(data)) {
      data.forEach(item => {
        if (!item || !item.translations || typeof item.translations !== 'object') return;
        Object.keys(item.translations).forEach(lang => {
          if (seen.has(lang) || gameSameLanguage(lang, baseLang)) return;
          const parsed = gameGlossaryTranslationParts(item.translations[lang]);
          if (parsed.term) {
            seen.add(lang);
            langs.push(lang);
          }
        });
      });
    }
    return langs;
  }, [data, baseLang]);
  const uiMatchedLang = useMemo(() => gameMatchUiLanguage(availableLangs, baseLang, uiLang), [availableLangs, baseLang, uiLang]);
  const userPickedLangRef = useRef(false);
  const [detectiveLang, setDetectiveLang] = useState(() => uiMatchedLang || baseLang);
  const activeLang = (!gameSameLanguage(detectiveLang, baseLang) && availableLangs.includes(detectiveLang)) ? detectiveLang : baseLang;
  const isTargetLang = !gameSameLanguage(activeLang, baseLang);
  useEffect(() => {
    if (!gameSameLanguage(detectiveLang, baseLang) && !availableLangs.includes(detectiveLang)) setDetectiveLang(uiMatchedLang || baseLang);
    else if (!userPickedLangRef.current && uiMatchedLang && gameSameLanguage(detectiveLang, baseLang)) setDetectiveLang(uiMatchedLang);
  }, [detectiveLang, availableLangs, baseLang, uiMatchedLang]);
  const [clueLangMode, setClueLangMode] = useState('base');
  const [showVowelMarks, setShowVowelMarks] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [rounds, setRounds] = useState([]), [index, setIndex] = useState(0);
  const [results, setResults] = useState([]), [answer, setAnswer] = useState(null);
  const [phase, setPhase] = useState('question'), [practice, setPractice] = useState(false);
  const [roundVersion, setRoundVersion] = useState(0);
  const [largeText, setLargeText] = useState(false);
  const [audioState, setAudioState] = useState({ text: '', status: 'idle', error: false });
  const ownedAudioRef = useRef(null), audioRequestRef = useRef(0);
  // Own a shared-player session by ID, including while audio is being generated.
  // Leaving a clue cancels our session without stopping another reader's audio.
  const stopOwnedAudio = () => {
    audioRequestRef.current++;
    const owned = ownedAudioRef.current;
    ownedAudioRef.current = null;
    if (owned && owned.id != null && owned.player.getCurrentId?.() === owned.id) owned.player.stop?.();
  };
  const stopAudio = () => { stopOwnedAudio(); setAudioState({ text: '', status: 'idle', error: false }); };
  const close = () => { stopAudio(); onClose?.(); };
  useEffect(() => {
    const sync = event => {
      const owned = ownedAudioRef.current, state = event.detail || {};
      setAudioState(previous => owned && state.currentId === owned.id
        ? { text: owned.text, status: state.status || (state.isPlaying ? 'playing' : 'idle'), error: state.status === 'error' }
        : { ...previous, text: '', status: 'idle' });
    };
    window.addEventListener('allo-speech-state', sync);
    return () => { window.removeEventListener('allo-speech-state', sync); stopOwnedAudio(); };
  }, []);
  const readAloud = (text, speakLang = '') => {
    const isActive = audioState.text === text && ['generating', 'playing'].includes(audioState.status);
    stopAudio();
    if (isActive) return;
    const player = window.AlloSpeechPlayer;
    if (!player || typeof player.speak !== 'function' || typeof player.getCurrentId !== 'function') {
      setAudioState({ text: '', status: 'error', error: true }); return;
    }
    const request = audioRequestRef.current;
    try {
      const previousId = player.getCurrentId();
      const opts = (speakLang && speakLang !== 'English')
        ? { reason: 'definition-detective', language: speakLang }
        : { reason: 'definition-detective' };
      const pending = player.speak(text, opts);
      Promise.resolve(pending).catch(() => {
        if (request === audioRequestRef.current) setAudioState({ text: '', status: 'error', error: true });
      });
      const id = player.getCurrentId();
      // A muted request does not acquire a session. Never claim pre-existing audio.
      const state = player.getState?.();
      if (id == null || id === previousId || !state?.isPlaying || state.currentText !== text) {
        setAudioState({ text: '', status: 'error', error: true }); return;
      }
      ownedAudioRef.current = { player, id, text };
      setAudioState({ text, status: state.status || 'generating', error: false });

    } catch (_) { setAudioState({ text: '', status: 'error', error: true }); }
  };
  const audioButton = (text, label, speakLang = '') => {
    const active = audioState.text === text && ['generating', 'playing'].includes(audioState.status);
    return <button type="button" onClick={() => readAloud(text, speakLang)} data-help-key="detective_read_aloud"
      className="min-h-11 rounded-lg border border-slate-400 bg-white text-slate-800 px-3 py-2 font-bold inline-flex items-center gap-2 focus-visible:ring-4 focus-visible:ring-indigo-500">
      {active ? <StopCircle size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
      {active ? message('stop_reading', 'Stop reading') : label}
    </button>;
  };
  const keyFor = value => stripGameEmoji(value).normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  const dataKey = JSON.stringify({
    lang: activeLang,
    rows: (Array.isArray(data) ? data : []).map(item => {
      if (!item || typeof item.term !== 'string' || typeof item.def !== 'string') return null;
      if (!isTargetLang) {
        if (!keyFor(item.term) || !keyFor(item.def)) return null;
        return { term: item.term.trim(), baseTerm: item.term.trim(), def: item.def.trim(), nativeDef: '', transliteration: '', isRtl: gameScriptIsRtl(gameScriptOf(item.term)), hasVowels: false };
      }
      const parsed = gameGlossaryTranslationParts(item.translations ? item.translations[activeLang] : null);
      if (!parsed.term || !keyFor(parsed.term) || !keyFor(item.def)) return null;
      return {
        term: parsed.term.trim(),
        baseTerm: item.term.trim(),
        def: item.def.trim(),
        nativeDef: (parsed.definition || '').trim(),
        transliteration: (parsed.transliteration || '').trim(),
        isRtl: gameScriptIsRtl(gameScriptOf(parsed.term)),
        hasVowels: matchingHasVowelMarks(parsed.term) || matchingHasVowelMarks(parsed.definition || '')
      };
    }).filter(Boolean)
  });
  const entries = useMemo(() => JSON.parse(dataKey, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }).rows || [], [dataKey]);
  const hasNativeClues = isTargetLang && entries.some(e => !!e.nativeDef);
  const hasAnyVowels = isTargetLang && entries.some(e => e.hasVowels);
  const hasAnyTranslit = isTargetLang && entries.some(e => !!e.transliteration);
  const useNativeClue = isTargetLang && clueLangMode === 'native' && hasNativeClues;
  const mix = values => {
    const shuffled = values.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };
  const buildRounds = () => {
    const terms = new Map(), definitions = new Map();
    entries.forEach(item => {
      const termKey = keyFor(item.term), definitionKey = keyFor(item.def);
      if (!terms.has(termKey)) terms.set(termKey, { key: termKey, term: item.term, baseTerm: item.baseTerm, transliteration: item.transliteration, isRtl: item.isRtl, hasVowels: item.hasVowels, defs: [], nativeDefs: [] });
      const term = terms.get(termKey);
      if (!term.defs.includes(item.def)) term.defs.push(item.def);
      if (item.nativeDef && !term.nativeDefs.includes(item.nativeDef)) term.nativeDefs.push(item.nativeDef);
      if (!definitions.has(definitionKey)) definitions.set(definitionKey, { key: definitionKey, def: item.def, nativeDef: item.nativeDef || '', accepted: new Set() });
      definitions.get(definitionKey).accepted.add(termKey);
    });
    return mix([...definitions.values()].map(clue => {
      const targets = [...terms.values()].filter(term => clue.accepted.has(term.key));
      if (!targets.length) return null;
      const target = mix(targets)[0];
      const distractors = selectDetectiveDistractors(target, clue, [...terms.values()], mix);
      if (!distractors.length) return null;
      return { key: clue.key, def: clue.def, nativeDef: clue.nativeDef, target, choices: mix([target, ...distractors]) };
    }).filter(Boolean));
  };
  const start = (nextRounds, isPractice = false) => {
    stopAudio();
    lockedRef.current = false; reportedRef.current = false;
    setRoundVersion(value => value + 1);
    setRounds(nextRounds); setIndex(0); setResults([]); setAnswer(null); setPhase('question'); setPractice(isPractice);
  };
  useEffect(() => { start(buildRounds()); }, [dataKey]);
  useGameDialogFocus(dialogRef, closeRef, close, true, false);
  useEffect(() => {
    if (phase === 'feedback') {
      feedbackRef.current?.focus({ preventScroll: true });
      // Keep the feedback explanation in view on narrow phones without scrolling the header off desktop screens.
      feedbackRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
    }
    else if (roundVersion > 0) promptRef.current?.focus();
  }, [phase, index, roundVersion]);
  useEffect(() => {
    if (phase !== 'complete' || reportedRef.current || !rounds.length) return;
    reportedRef.current = true;
    if (practice) return;
    const correctCount = results.filter(result => result.correct).length;
    callbacksRef.current.onScoreUpdate?.(correctCount * 10, 'Definition Detective Complete');
    callbacksRef.current.onGameComplete?.('definitionDetective', {
      score: correctCount * 10, correctCount, correctPlacements: correctCount,
      totalItems: rounds.length, isPerfect: correctCount === rounds.length,
    });
  }, [phase, results, rounds.length, practice]);
  const current = rounds[index];
  const choose = choice => {
    if (lockedRef.current || phase !== 'question' || !current) return;
    lockedRef.current = true;
    stopAudio();
    const correct = !!choice && choice.key === current.target.key;
    const result = { ...current, choice, correct, skipped: !choice };
    setAnswer(result); setResults(previous => [...previous, result]); setPhase('feedback');
    if (choice) callbacksRef.current.playSound?.(correct ? 'correct' : 'incorrect');
  };
  const next = () => {
    if (phase !== 'feedback' || !lockedRef.current) return;
    stopAudio();
    lockedRef.current = false;
    if (index + 1 === rounds.length) { setPhase('complete'); return; }
    lockedRef.current = false; setIndex(value => value + 1); setAnswer(null); setPhase('question');
  };
  const missed = results.filter(result => !result.correct);
  const correctCount = results.length - missed.length;
  const title = message('title', 'Definition Detective');
  const activeClueRaw = current ? (useNativeClue && current.nativeDef ? current.nativeDef : current.def) : '';
  const activeClueShown = (useNativeClue && !showVowelMarks) ? matchingStripVowelMarks(activeClueRaw) : activeClueRaw;
  const activeClueLang = useNativeClue ? activeLang : baseLang;
  const activeClueRtl = gameScriptIsRtl(gameScriptOf(activeClueRaw));
  const clueAudio = current
    ? (isTargetLang
      ? (useNativeClue ? activeClueRaw : current.def)
      : message('question', 'Which term matches this definition?') + ' ' + current.def + ' ' + message('choices', 'Answer choices') + ': ' + current.choices.map(choice => choice.term).join('. '))
    : '';
  const feedbackAudio = answer
    ? (isTargetLang
      ? (useNativeClue ? (current.target.term + '. ' + activeClueRaw) : current.def)
      : current.target.term + '. ' + current.def + (!answer.correct && answer.choice ? ' ' + answer.choice.term + '. ' + answer.choice.defs.join('. ') : ''))
    : '';
  const detectiveShortcutRef = useRef({});
  detectiveShortcutRef.current = { phase, current, answer, choose, next, readAloud, clueAudio, feedbackAudio, activeClueLang };
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const onKeyDown = (event) => {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target && target.closest && target.closest('[data-allo-reading-settings]')) return;
      const tag = target && target.tagName ? String(target.tagName).toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) return;
      const st = detectiveShortcutRef.current;
      if (!st.current) return;
      if (st.phase === 'question' && /^[1-4]$/.test(event.key)) {
        const idx = Number(event.key) - 1;
        if (idx >= 0 && idx < st.current.choices.length) {
          event.preventDefault();
          st.choose(st.current.choices[idx]);
        }
        return;
      }
      if ((event.key === 'p' || event.key === 'P') && (st.phase === 'question' || st.phase === 'feedback')) {
        event.preventDefault();
        st.readAloud(st.phase === 'feedback' ? st.feedbackAudio : st.clueAudio, st.activeClueLang);
        return;
      }
      if (st.phase === 'feedback' && st.answer) {
        if (event.key === 'ArrowRight' || event.key === 'PageDown') {
          event.preventDefault();
          st.next();
        } else if (event.key === 'Enter' && !(target && target.closest && target.closest('button,a'))) {
          event.preventDefault();
          st.next();
        }
      }
    };
    dialog.addEventListener('keydown', onKeyDown);
    return () => dialog.removeEventListener('keydown', onKeyDown);
  }, []);
  const choiceStyle = 'w-full min-w-0 max-w-full min-h-14 rounded-xl border-2 px-4 py-4 text-start text-base sm:text-lg font-bold break-words [overflow-wrap:anywhere] focus-visible:ring-4 focus-visible:ring-indigo-500 focus-visible:ring-offset-2';
  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="definition-detective-title" aria-describedby="detective-instructions"
      className="fixed inset-0 z-[260] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5">
      <div className={"bg-white w-full max-w-3xl max-h-[94vh] overflow-y-auto overscroll-contain rounded-2xl shadow-2xl border border-indigo-200 " + (largeText ? "detective-large-text" : "")}>
        <style>{".detective-large-text{overflow-wrap:anywhere;word-break:break-word}.detective-large-text [data-detective-reading]{font-size:1.5rem;line-height:1.75;overflow-wrap:anywhere}.detective-large-text [data-help-key=detective_choice]{font-size:1.375rem;line-height:1.6;min-width:0;max-width:100%;overflow-wrap:anywhere}.detective-large-text button{max-width:100%;overflow-wrap:anywhere}[data-help-key=detective_choice]:disabled{opacity:1}@media(forced-colors:active){[aria-labelledby=definition-detective-title] header,[aria-labelledby=definition-detective-title] header *{color:CanvasText;background-color:Canvas}[data-help-key=detective_choice][data-answer-state=correct]{outline:3px solid Highlight;outline-offset:-5px}[data-help-key=detective_choice][data-answer-state=wrong]{border-style:dashed}}"}</style>
        <header data-game-header="true" className="flex flex-wrap items-start justify-between gap-3 bg-indigo-700 text-white p-4 sm:p-6 rounded-t-2xl">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-100 mb-2 break-words">{message('eyebrow', 'Vocabulary • meaning practice')}</p>
            <h2 id="definition-detective-title" className="text-2xl sm:text-3xl font-black break-words [overflow-wrap:anywhere]">{title}</h2>
            <p id="detective-instructions" className="mt-2 text-sm text-indigo-100 break-words">{message('instructions', 'Read the clue, choose a term, and check its meaning. Take your time.')}</p>
          </div>
          <div className="flex flex-wrap shrink-0 gap-1"><GameThemeToggle showReadingSettings={false} /><GameReadingSettingsButton className="text-white hover:bg-indigo-600 focus-visible:ring-white focus-visible:ring-offset-indigo-700" /><button ref={closeRef} type="button" onClick={close} aria-label={gameMessage(t, 'common.close', 'Close')}
            className="min-w-11 min-h-11 rounded-full hover:bg-indigo-600 focus-visible:ring-2 focus-visible:ring-white"><X size={22} aria-hidden="true" className="mx-auto" /></button></div>
        </header>
        <div className="p-4 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <button type="button" aria-pressed={largeText} onClick={() => setLargeText(value => !value)} className="min-h-11 rounded-lg border border-slate-400 bg-white text-slate-800 px-3 py-2 font-bold focus-visible:ring-4 focus-visible:ring-indigo-500">{message('larger_text', 'Larger text')}</button>
            {availableLangs.length > 0 && (
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                <span>{message('language_label', 'Term Language')}:</span>
                <select
                  id="detective-lang-select"
                  data-detective-lang-select="1"
                  aria-label={message('language_label', 'Term Language')}
                  value={activeLang}
                  onChange={e => { userPickedLangRef.current = true; setDetectiveLang(e.target.value); }}
                  className="min-h-11 rounded-lg border border-slate-400 bg-white px-3 py-1.5 text-sm font-bold text-slate-900 focus-visible:ring-4 focus-visible:ring-indigo-500"
                >
                  <option value={baseLang}>{gameLanguageLabel(t, baseLang)}</option>
                  {availableLangs.map(lang => <option key={lang} value={lang}>{gameLanguageLabel(t, lang)}</option>)}
                </select>
              </label>
            )}
            {isTargetLang && hasNativeClues && (
              <button
                type="button"
                data-detective-clue-lang-toggle="1"
                aria-pressed={useNativeClue}
                onClick={() => setClueLangMode(m => m === 'native' ? 'base' : 'native')}
                className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold focus-visible:ring-4 focus-visible:ring-indigo-500 ${useNativeClue ? 'bg-indigo-700 text-white border-indigo-700' : 'bg-white text-slate-800 border-slate-400 hover:bg-slate-50'}`}
              >
                {useNativeClue ? `${gameLanguageLabel(t, activeLang)} ${t('games.crossword.clues') || 'clues'}` : `${gameLanguageLabel(t, baseLang)} ${t('games.crossword.clues') || 'clues'}`}
              </button>
            )}
            {isTargetLang && hasAnyVowels && (
              <button
                type="button"
                data-detective-vowel-marks-toggle="1"
                aria-pressed={showVowelMarks}
                onClick={() => setShowVowelMarks(v => !v)}
                className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold focus-visible:ring-4 focus-visible:ring-indigo-500 ${showVowelMarks ? 'bg-indigo-50 text-indigo-800 border-indigo-300' : 'bg-white text-slate-800 border-slate-400 hover:bg-slate-50'}`}
              >
                {showVowelMarks ? gameMessage(t, 'glossary.vowel_marks_on', 'Vowel marks: On') : gameMessage(t, 'glossary.vowel_marks_off', 'Vowel marks: Off')}
              </button>
            )}
            {isTargetLang && hasAnyTranslit && (
              <button
                type="button"
                data-detective-translit-toggle="1"
                aria-pressed={showTransliteration}
                onClick={() => setShowTransliteration(v => !v)}
                className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold focus-visible:ring-4 focus-visible:ring-indigo-500 ${showTransliteration ? 'bg-indigo-50 text-indigo-800 border-indigo-300' : 'bg-white text-slate-800 border-slate-400 hover:bg-slate-50'}`}
              >
                {showTransliteration ? gameMessage(t, 'glossary.transliteration_on', 'Transliteration: On') : gameMessage(t, 'glossary.transliteration_off', 'Transliteration: Off')}
              </button>
            )}
            <span className="text-sm text-slate-600">{message('no_timer', 'No timer. Read or listen at your own pace.')}</span>
          </div>
          <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-slate-700 mb-3">{audioState.error ? message('audio_unavailable', 'Audio is unavailable. Check your sound settings and try again. You can keep reading on screen.') : audioState.status === 'generating' ? message('audio_preparing', 'Preparing audio. Use Stop reading to cancel.') : audioState.status === 'playing' ? message('audio_playing', 'Reading aloud.') : ''}</p>
          {!rounds.length ? <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900">
            {message('empty', 'Add at least two terms with different definitions to play. Terms with the same meaning will not be used as misleading answer choices.')}
          </p> : phase === 'complete' ? <section aria-labelledby="detective-summary-title">
            <h3 ref={promptRef} tabIndex={-1} id="detective-summary-title" aria-describedby="detective-summary-count" className="text-2xl font-black text-slate-900">{practice ? message('practice_complete', 'Practice complete') : message('complete', 'Case closed!')}</h3>
            <p id="detective-summary-count" className="mt-3 text-lg text-slate-700"><strong>{correctCount} / {rounds.length}</strong> {message('correct', 'correct')}</p>
            {!practice && <p className="mt-1 text-sm text-slate-600">{message('score', 'Points')}: {correctCount * 10}</p>}
            <p className="mt-4 text-slate-700">{missed.length ? message('review_prompt', 'These meanings are worth another look:') : message('all_correct', 'You matched every clue. Try explaining one of these terms in your own words.')}</p>
            {!!missed.length && <ul className="mt-3 space-y-3">{missed.map(result => <li key={result.key} className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <strong data-detective-reading className="text-slate-900 break-words" dir="auto">{result.target.term}</strong><p data-detective-reading className="mt-1 text-slate-700 break-words" dir="auto">{result.def}</p>
            </li>)}</ul>}
            <div className="mt-6 flex flex-wrap gap-3">
              {!!missed.length && audioButton(missed.map(result => result.target.term + ". " + result.def).join(". "), message('read_review', 'Read review aloud'))}
              {!!missed.length && <button type="button" data-help-key="detective_practice_missed" onClick={() => start(mix(missed.map(({ choice, correct, ...round }) => ({ ...round, choices: mix(round.choices) }))), true)}
                className="min-h-11 rounded-lg bg-indigo-700 text-white px-4 py-3 font-bold focus-visible:ring-4 focus-visible:ring-indigo-400">{message('practice_missed', 'Practise missed clues')}</button>}
              <button type="button" data-help-key="detective_new_round" onClick={() => start(buildRounds())} className="min-h-11 rounded-lg border border-slate-300 bg-white text-slate-800 px-4 py-3 font-bold focus-visible:ring-4 focus-visible:ring-indigo-400">{message('play_again', 'New round')}</button>
            </div>
            {!!missed.length && <p className="mt-2 text-xs text-slate-600">{message('practice_note', 'Practice helps you learn; it does not add points or another completion record.')}</p>}
          </section> : current && <section aria-labelledby="detective-clue">
            <div className="flex flex-wrap justify-between gap-3 text-sm font-bold text-indigo-800 mb-3">
              <span id="detective-position">{practice ? message('practice', 'Practice') : message('clue', 'Clue')} {index + 1} / {rounds.length}</span>
              <span>{message('answered', 'Answered')}: {results.length} / {rounds.length}</span>
            </div>
            <progress aria-label={message('progress', 'Clues answered')} max={rounds.length} value={results.length} className="w-full h-2 accent-indigo-600 mb-5" />
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-3">{message('question', 'Which term matches this definition?')}</p>
              <h3 ref={promptRef} tabIndex={-1} id="detective-clue" data-detective-reading data-detective-clue-lang={activeClueLang} aria-describedby="detective-position" dir={activeClueRtl ? 'rtl' : 'auto'} lang={gameBcp47(activeClueLang)} className="text-lg sm:text-2xl leading-relaxed font-semibold text-slate-900 break-words">{activeClueShown}</h3>
            </div>
            <div className="mt-3">{audioButton(clueAudio, message('read_clue', 'Read clue and choices aloud'), activeClueLang)}</div>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label={message('choices', 'Answer choices')} aria-describedby="detective-clue">
              {current.choices.map((choice, idx) => {
                const correct = answer && choice.key === current.target.key;
                const wrong = answer && choice.key === answer.choice?.key && !answer.correct;
                const shownChoice = isTargetLang && !showVowelMarks ? matchingStripVowelMarks(choice.term) : choice.term;
                return <button key={choice.key} type="button" data-help-key="detective_choice" data-answer-state={correct ? "correct" : wrong ? "wrong" : undefined} aria-keyshortcuts={String(idx + 1)} disabled={phase !== 'question'} onClick={() => choose(choice)}
                  className={choiceStyle + (correct ? ' bg-emerald-50 border-emerald-600 text-emerald-900' : wrong ? ' bg-rose-50 border-rose-500 text-rose-900' : ' bg-white border-slate-300 text-slate-800 enabled:hover:border-indigo-600 enabled:hover:bg-indigo-50')}>
                  {isTargetLang ? (
                    <>
                      <bdi dir={choice.isRtl ? 'rtl' : 'ltr'} lang={gameBcp47(activeLang)} data-detective-target-term={activeLang} className="block">{shownChoice}</bdi>
                      {showTransliteration && choice.transliteration && <span dir="ltr" data-detective-transliteration={activeLang} className="block text-xs font-medium text-indigo-700 mt-0.5">{choice.transliteration}</span>}
                    </>
                  ) : (
                    <span dir="auto">{choice.term}</span>
                  )}
                  {correct && <span className="block mt-1 text-xs">✓ {message('correct_answer', 'Correct answer')}</span>}{wrong && <span className="block mt-1 text-xs">× {message('your_choice', 'Your choice')}</span>}
                </button>;
              })}
            </div>
            {phase === 'question' && <button type="button" data-help-key="detective_not_sure" onClick={() => choose(null)} className="mt-4 min-h-11 rounded-lg border border-slate-400 bg-white text-slate-800 px-4 py-3 font-bold focus-visible:ring-4 focus-visible:ring-indigo-500">{message('not_sure', 'Not sure yet — show the meaning')}</button>}
            {answer && <div className="mt-5">
              <div role="region" aria-labelledby="detective-feedback-title" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-800">
                <h4 ref={feedbackRef} tabIndex={-1} id="detective-feedback-title" aria-describedby="detective-feedback-meaning" className="font-bold text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">{answer.skipped ? message('learn_meaning', 'Let’s learn this meaning') : answer.correct ? message('well_done', 'That is the match!') : message('compare', 'Compare the meanings:')}</h4>
                <div id="detective-feedback-meaning" data-detective-reading>
                <p className="mt-2 break-words" dir="auto"><strong dir={current.target.isRtl ? 'rtl' : 'auto'}>{isTargetLang && !showVowelMarks ? matchingStripVowelMarks(current.target.term) : current.target.term}</strong>{isTargetLang && current.target.baseTerm ? ` (${current.target.baseTerm})` : ''} — {activeClueShown}</p>
                {!answer.correct && answer.choice && <p className="mt-2 break-words" dir="auto"><strong dir={answer.choice.isRtl ? 'rtl' : 'auto'}>{isTargetLang && !showVowelMarks ? matchingStripVowelMarks(answer.choice.term) : answer.choice.term}</strong> — {(useNativeClue && answer.choice.nativeDefs?.length ? answer.choice.nativeDefs : answer.choice.defs).join(' / ')}</p>}
                </div>
                <div className="mt-3">{audioButton(feedbackAudio, message('read_feedback', 'Read feedback aloud'), activeClueLang)}</div>
              </div>
              <button ref={nextRef} type="button" data-help-key="detective_next" onClick={next} className="mt-4 min-h-11 w-full sm:w-auto rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white px-6 py-3 font-bold focus-visible:ring-4 focus-visible:ring-indigo-400">
                {index + 1 === rounds.length ? message('review', 'See my review') : message('next', 'Next clue')} <span aria-hidden="true">→</span>
              </button>
            </div>}
            <p data-detective-shortcuts="true" className="mt-4 text-xs text-slate-600">{message('shortcuts_hint', 'Keys: 1–4 choose · Enter / → next · P read aloud')}</p>
          </section>}
        </div>
      </div>
    </div>
  );
});



// ── MultiZoneSortGame — shared base for Frayer / See-Think-Wonder / Story Map ──
// Generic N-zone drag-and-drop sort. Each zone has an id, label, and color.
// Items in `data.zones[zoneId]` are pre-classified as belonging to that zone;
// game shuffles them all into a bank, student drags each to the correct zone.
// Visual layout adapts to layoutMode: 'grid-2x2' (Frayer), 'columns-3' (STW),
// 'arc-5' (Story Map; rendered as 5-column row since true SVG arc + drag is
// out of scope for v1).
const _MultiZoneColorMap = {
  indigo:  { panel: 'bg-indigo-50/70',  header: 'bg-indigo-600 text-white',  dot: 'text-indigo-700',  ring: 'ring-indigo-300', border: 'border-indigo-200' },
  emerald: { panel: 'bg-emerald-50/70', header: 'bg-emerald-700 text-white', dot: 'text-emerald-500', ring: 'ring-emerald-300', border: 'border-emerald-200' },
  amber:   { panel: 'bg-amber-50/70',   header: 'bg-amber-700 text-white',   dot: 'text-amber-500',   ring: 'ring-amber-300',   border: 'border-amber-200' },
  rose:    { panel: 'bg-rose-50/70',    header: 'bg-rose-700 text-white',    dot: 'text-rose-500',    ring: 'ring-rose-300',    border: 'border-rose-200' },
  sky:     { panel: 'bg-sky-50/70',     header: 'bg-sky-700 text-white',     dot: 'text-sky-700',     ring: 'ring-sky-300',     border: 'border-sky-200' },
  violet:  { panel: 'bg-violet-50/70',  header: 'bg-violet-600 text-white',  dot: 'text-violet-500',  ring: 'ring-violet-300',  border: 'border-violet-200' },
  cyan:    { panel: 'bg-cyan-50/70',    header: 'bg-cyan-700 text-white',    dot: 'text-cyan-700',    ring: 'ring-cyan-300',    border: 'border-cyan-200' },
  red:     { panel: 'bg-red-50/70',     header: 'bg-red-700 text-white',     dot: 'text-red-500',     ring: 'ring-red-300',     border: 'border-red-200' },
};
const MultiZoneSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "", gameKey, gameLabel, zoneConfig, layoutMode = 'columns', captionText = "" }) => {
  const { t } = useContext(LanguageContext);
  const sortHints = useDiagramSortHints(t, gameKey);
  const reducedMotion = useReducedMotion();
  const scoreTrackerRef = useRef(null);
  if (!scoreTrackerRef.current) scoreTrackerRef.current = makeSortScoreTracker();
  const [items, setItems] = useState([]);
  const [score, setScore] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [activeDropZone, setActiveDropZone] = useState(null);
  const [keyboardSelectedItemId, setKeyboardSelectedItemId] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const gameContainerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const playAgainRef = useRef(null);
  const winDialogRef = useRef(null);
  const moveMenuRef = useRef(null);
  useGameDialogFocus(gameContainerRef, closeButtonRef, onClose);
  useEffect(() => { if (isWon && playAgainRef.current) playAgainRef.current.focus(); }, [isWon]);
  const dataFingerprint = useMemo(() => {
    if (!data || !data.zones) return '';
    return JSON.stringify(zoneConfig.map(z => [z.id, data.zones[z.id] || []]));
  }, [data, zoneConfig]);
  useEffect(() => {
    if (!dataFingerprint) return;
    const all = [];
    zoneConfig.forEach(zone => {
      const zoneItems = (data.zones && data.zones[zone.id]) || [];
      zoneItems.forEach((it, i) => {
        const text = typeof it === 'object' ? (it?.text || '') : String(it);
        if (!text.trim()) return;
        all.push({
          id: `${gameKey}-${zone.id}-${i}-${Math.random().toString(36).substr(2, 6)}`,
          text,
          correctZone: zone.id,
          currentZone: 'bank',
        });
      });
    });
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
    setItems(all);
    setScore(0);
    setIsWon(false);
    setAttempts(0);
    setKeyboardSelectedItemId(null);
    setAnnouncement(`${gameLabel} ready. ${all.length} items are in the bank.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataFingerprint]);
  const placeItem = (item, targetZone) => {
    sortHints.clear();
    if (targetZone === 'bank') {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentZone: 'bank' } : i));
      if (playSound) playSound('click');
      setAnnouncement(`Moved "${item.text}" back to the bank.`);
      return;
    }
    const zoneLabel = (zoneConfig.find(z => z.id === targetZone) || {}).label || targetZone;
    if (item.correctZone === targetZone) {
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, currentZone: targetZone } : i));
      const delta = scoreTrackerRef.current.correct(item.id);
       if (delta > 0) setScore(s => s + delta);
      if (playSound) playSound('correct');
      setAnnouncement(`Correct. "${item.text}" belongs in ${zoneLabel}.`);
    } else {
      setAttempts(a => a + 1);
      setScore(s => Math.max(0, s + scoreTrackerRef.current.incorrect(item.id)));
      if (playSound) playSound('incorrect');
      const sortHint = sortHints.showMistake(item.id);
      setAnnouncement(`Not quite. "${item.text}" does not belong in ${zoneLabel}. ${sortHint}`);
    }
  };
  const focusMultiZoneItem = (itemId) => {
    window.setTimeout(() => Array.from(gameContainerRef.current?.querySelectorAll('[data-multi-zone-item-id]') || []).find(el => el.getAttribute('data-multi-zone-item-id') === String(itemId))?.focus(), 0);
  };
  const cancelMultiZoneSelection = () => {
    const itemId = keyboardSelectedItemId;
    setKeyboardSelectedItemId(null);
    setAnnouncement('Selection cancelled.');
    if (itemId) focusMultiZoneItem(itemId);
  };
  const toggleMultiZoneSelection = (event, item) => {
    event.stopPropagation();
    if (keyboardSelectedItemId === item.id) { cancelMultiZoneSelection(); return; }
    sortHints.clear();
    setKeyboardSelectedItemId(item.id);
    const zoneNames = zoneConfig.map(z => z.label).join(', ');
    setAnnouncement(`Selected: ${item.text}. Choose a destination: ${zoneNames}, or Bank.`);
    if (playSound) playSound('click');
  };
  const handleKeyboardMove = (zone) => {
    if (!keyboardSelectedItemId) return;
    const item = items.find(i => i.id === keyboardSelectedItemId);
    if (!item) return;
    const itemId = item.id;
    placeItem(item, zone);
    setKeyboardSelectedItemId(null);
    focusMultiZoneItem(itemId);
  };
  useEffect(() => {
    if (!keyboardSelectedItemId || !moveMenuRef.current) return;
    moveMenuRef.current.querySelector('button')?.focus();
  }, [keyboardSelectedItemId]);
  const handleDragStart = (e, item) => { setDraggedItem(item); e.dataTransfer.effectAllowed = 'move'; };
  const handleDragOver = (e, zone) => { e.preventDefault(); setActiveDropZone(zone); };
  const handleDragLeave = () => setActiveDropZone(null);
  const handleDrop = (e, zone) => {
    e.preventDefault();
    setActiveDropZone(null);
    if (!draggedItem) return;
    placeItem(draggedItem, zone);
    setDraggedItem(null);
  };
  useEffect(() => {
    if (!isWon && items.length > 0 && items.every(i => i.currentZone !== 'bank')) {
      const allCorrect = items.every(i => i.currentZone === i.correctZone);
      if (allCorrect) {
        setIsWon(true);
        setAnnouncement(`${t('games.bucket_sort.all_sorted') || 'All sorted!'}. ${t('games.bucket_sort.final_score_label') || 'Final score:'} ${score}`);
        if (onScoreUpdate) onScoreUpdate(score, gameLabel);
        if (playSound) playSound('correct');
        if (onGameComplete) onGameComplete(gameKey, { score, itemsSorted: items.length, totalItems: items.length, incorrectAttempts: attempts });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, isWon]);
  const reset = () => {
    sortHints.reset();
    scoreTrackerRef.current = makeSortScoreTracker();
    setDraggedItem(null);
    setActiveDropZone(null);
    const shuffled = [...items].map(i => ({ ...i, currentZone: 'bank' }));
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setItems(shuffled);
    setScore(0); setIsWon(false); setAttempts(0); setKeyboardSelectedItemId(null);
    setAnnouncement('Board reset. All items returned to the bank.');
    window.setTimeout(() => gameContainerRef.current?.focus(), 0);
  };
  const bankItems = useMemo(() => items.filter(i => i.currentZone === 'bank'), [items]);

  const zoneCountClass = layoutMode === 'grid-2x2' ? 'grid-cols-1 sm:grid-cols-2' : (zoneConfig.length === 3 ? 'grid-cols-1 md:grid-cols-3' : zoneConfig.length === 5 ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-5' : 'grid-cols-1 md:grid-cols-3');
  const renderMultiZoneItem = (item, zoneLabel, borderClass = 'border-slate-300') => {
    const selected = keyboardSelectedItemId === item.id;
    return (
      <div key={item.id} data-org-card="true" data-org-state={selected ? 'selected' : 'idle'} draggable onDragStart={(event) => handleDragStart(event, item)} className={`rounded-lg shadow-sm flex items-stretch gap-1 bg-white border-2 ${borderClass} ${selected ? 'ring-4 ring-yellow-400' : ''}`}>
        <button
          type="button"
          data-org-card-btn="true"
          data-multi-zone-item-id={item.id}
          aria-pressed={selected}
          aria-label={_alloW2DT("games.ui.press_to", "{v1}, {v2}. Press to {v3}.", { v1: item.text, v2: zoneLabel, v3: selected ? 'cancel selection' : 'select and move' })}
          onClick={(event) => toggleMultiZoneSelection(event, item)}
          data-gm-rounded-s="md" className={`min-h-11 flex-1 min-w-0 rounded-s-md px-3 py-2 text-start text-xs font-medium text-slate-800 hover:bg-indigo-50/40 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 ${reducedMotion ? '' : 'transition-colors'}`}
        >
          {item.text}
        </button>
        <div className="flex items-center pe-1 shrink-0">
          <SpeakButton text={item.text} label={_alloW2DT("games.ui.read", "Read {v1}", { v1: item.text })} size={13} />
        </div>
      </div>
    );
  };
  const renderZone = (zone) => {
    const c = _MultiZoneColorMap[zone.color] || _MultiZoneColorMap.indigo;
    const zoneItems = items.filter(i => i.currentZone === zone.id);
    const isActive = activeDropZone === zone.id;
    return (
      <div
        key={zone.id}
        role="group"
        data-org-zone="true"
        data-org-zone-active={isActive ? 'true' : 'false'}
        onDrop={(e) => handleDrop(e, zone.id)}
        onDragOver={(e) => handleDragOver(e, zone.id)}
        onDragLeave={handleDragLeave}
        aria-label={_alloW2DT("games.ui.drop_zone", "Drop zone: {v1}", { v1: zone.label })}
        className={`${c.panel} border-2 ${c.border} rounded-xl p-3 min-h-[140px] ${!reducedMotion ? 'transition-all' : ''} ${isActive ? `ring-4 ${c.ring} ${!reducedMotion ? 'scale-[1.02]' : ''}` : ''}`}
      >
        <h4 data-org-zone-header="true" className={`${c.header} flex items-center justify-center gap-2 font-black text-sm uppercase tracking-wide text-center py-1.5 px-2 rounded-md mb-2`}>
          <span>{zone.label}</span>
          <SpeakButton text={zone.label} size={12} />
        </h4>
        <div className="space-y-1.5">
          {zoneItems.map(item => renderMultiZoneItem(item, `sorted into ${zone.label}`, c.border))}
        </div>
      </div>
    );
  };
  return (
    <div
      ref={gameContainerRef}
      tabIndex={-1}
      data-organizer-game="multi-zone"
      className="fixed inset-0 z-[200] bg-slate-900/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="multi-zone-game-title"
    >
      <div data-org-modal="true" className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[92vh] overflow-y-auto p-5">
        <div data-org-modal-header="true" className="flex flex-wrap justify-between items-start gap-4 mb-3">
          <div>
            <h2 id="multi-zone-game-title" className="text-xl font-black text-slate-800 flex items-center gap-2">
              <Gamepad2 size={22} className="text-indigo-700" aria-hidden="true" />
              {gameLabel}
            </h2>
            {topicTitle ? <p className="text-xs text-slate-600 mt-0.5">{_alloW2DT("games.ui.topic", "Topic:")} <strong>{topicTitle}</strong></p> : null}
            {captionText ? <p className="text-xs text-slate-600 italic mt-1">{captionText}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!isWon && !keyboardSelectedItemId && <DiagramSortTipButton hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle())} t={t} tipId="multi-zone-sort-tip-panel" variant="surface" />}
            <div data-org-score="true" className="min-h-11 flex items-center bg-slate-100 px-3 py-1.5 rounded-full text-sm font-bold text-slate-800 border border-slate-300">{_alloW2DT("games.ui.score", "Score:")} <span className="text-indigo-700 ms-1">{score}</span></div>
            <GameThemeToggle variant="surface" />
            <button type="button" onClick={reset} className="min-h-11 px-3 py-1.5 text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 rounded-md hover:bg-amber-100 focus:ring-2 focus:ring-amber-600 focus:ring-offset-2">{_alloW2DT("games.memory.reset", "Reset")}</button>
            <button ref={closeButtonRef} type="button" onClick={onClose} className="min-h-11 px-3 py-1.5 text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300 rounded-md hover:bg-slate-200 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">{_alloW2DT("games.ui.close", "Close")}</button>
          </div>
        </div>
        <div className="sr-only" role="status" aria-live="polite">{announcement}</div>
        {!isWon && !keyboardSelectedItemId && <DiagramSortTipBanner hints={sortHints} tipId="multi-zone-sort-tip-panel" />}
        {/* Bank */}
        <div
          role="group"
          data-org-bank="true"
          onDrop={(e) => handleDrop(e, 'bank')}
          onDragOver={(e) => handleDragOver(e, 'bank')}
          onDragLeave={handleDragLeave}
          aria-label={t('games.bucket_sort.bank_label') || 'Unsorted item bank'}
          className={`bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-3 mb-3 ${activeDropZone === 'bank' ? 'ring-4 ring-slate-300' : ''}`}
        >
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 text-center">{_alloW2DT("games.ui.bank", "Bank (")}{bankItems.length} {_alloW2DT("games.ui.item", "item")}{bankItems.length === 1 ? '' : 's'} {_alloW2DT("games.ui.remaining", "remaining)")}</div>
          <div className="flex flex-wrap gap-2 justify-center min-h-[50px]">
            {items.length === 0 ? (
              <span className="text-xs italic text-slate-700">{t('games.bucket_sort.no_items') || 'No items available to sort.'}</span>
            ) : bankItems.length === 0 ? (
              <span className="text-xs italic text-slate-700">{t('games.bucket_sort.bank_empty') || 'All items placed.'}</span>
            ) : (
              bankItems.map(item => renderMultiZoneItem(item, 'in the bank'))
            )}
          </div>
        </div>
        {/* Zones */}
        <div className={`grid ${zoneCountClass} gap-3`}>
          {zoneConfig.map(renderZone)}
        </div>
        {keyboardSelectedItemId && (
          <div role="presentation" className="fixed inset-0 z-[205] bg-slate-900/60 flex items-center justify-center p-4" onClick={cancelMultiZoneSelection}>
            <div
              ref={moveMenuRef}
              data-org-subdialog="true"
              style={{ maxHeight: 'calc(100dvh - 2rem)', overflowY: 'auto' }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="multi-zone-move-title"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                if (event.key === 'Escape') { event.preventDefault(); cancelMultiZoneSelection(); return; }
                if (event.key !== 'Tab') return;
                const focusable = getGameDialogFocusable(event.currentTarget);
                if (!focusable.length) { event.preventDefault(); return; }
                const first = focusable[0], last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }}
              className={`bg-white rounded-2xl shadow-2xl border-2 border-indigo-500 p-5 max-w-lg w-full ${reducedMotion ? '' : 'animate-in motion-reduce:animate-none zoom-in-95 duration-200'}`}
            >
              <h3 id="multi-zone-move-title" className="font-black text-slate-800 text-center mb-3">{_alloW2DT("games.choose_destination_aria", "Choose a destination")}</h3>
              <DiagramSortTip hints={sortHints} onToggle={() => setAnnouncement(sortHints.toggle(keyboardSelectedItemId))} t={t} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {zoneConfig.map(zone => (
                  <button key={zone.id} type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove(zone.id)} className="min-h-11 px-4 py-2 rounded-lg bg-indigo-50 border border-indigo-300 text-indigo-900 font-bold focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                    {zone.label}
                  </button>
                ))}
                <button type="button" data-org-dest-btn="true" onClick={() => handleKeyboardMove('bank')} className="min-h-11 px-4 py-2 rounded-lg bg-slate-100 border border-slate-400 text-slate-800 font-bold focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">{_alloW2DT("games.ui.bank_2", "Bank")}</button>
                <button type="button" data-org-inline-btn="true" onClick={cancelMultiZoneSelection} className="min-h-11 px-4 py-2 rounded-lg text-slate-700 underline font-bold focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">{_alloW2DT("games.ui.cancel", "Cancel")}</button>
              </div>
            </div>
          </div>
        )}
        {/* Win modal */}
        {isWon && (
          <div role="presentation" className="fixed inset-0 z-[210] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
            {!reducedMotion && <ConfettiExplosion />}
            <div
              ref={winDialogRef}
              data-org-subdialog="true"
              role="dialog"
              aria-modal="true"
              aria-labelledby="multi-zone-win-title"
              aria-describedby="multi-zone-win-description"
              onKeyDown={event => {
                event.stopPropagation();
                if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
                if (event.key !== 'Tab') return;
                const focusable = getGameDialogFocusable(event.currentTarget);
                if (!focusable.length) { event.preventDefault(); return; }
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
              }}
              className={`bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full text-center${reducedMotion ? '' : ' animate-in motion-reduce:animate-none zoom-in-95 duration-300'}`}
            >
              <div className="text-5xl mb-3" aria-hidden="true">🎉</div>
              <h3 id="multi-zone-win-title" className="text-2xl font-black text-slate-800 mb-2">{t('games.bucket_sort.all_sorted') || 'All sorted!'}</h3>
              <p id="multi-zone-win-description" className="text-sm text-slate-600 mb-4">{t('games.bucket_sort.final_score_label') || 'Final score:'} <strong className="text-indigo-700">{score}</strong>{attempts > 0 ? (" " + _alloW2DT("games.ui.with_incorrect", "(with {v1} incorrect {v2})", { v1: attempts, v2: attempts === 1 ? 'attempt' : 'attempts' })) : ''}</p>
              <div className="flex gap-2 justify-center">
                <button ref={playAgainRef} type="button" data-org-primary-btn="true" onClick={reset} className="min-h-11 px-4 py-2 bg-indigo-600 text-white rounded-md font-bold hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">{t('games.bucket_sort.play_again') || 'Play again'}</button>
                <button type="button" onClick={onClose} className="min-h-11 px-4 py-2 bg-slate-200 text-slate-800 rounded-md font-bold hover:bg-slate-300 focus:ring-2 focus:ring-indigo-500">{t('common.close') || 'Close'}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

// ── FrayerSortGame — wrapper ──
const FrayerSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const branches = Array.isArray(data?.branches) ? data.branches : [];
  const zoneConfig = [
    { id: 'def',   label: branches[0]?.title || _alloW2DT("games.ui.definition", "Definition"),     color: 'indigo' },
    { id: 'char',  label: branches[1]?.title || _alloW2DT("games.ui.characteristics", "Characteristics"), color: 'emerald' },
    { id: 'ex',    label: branches[2]?.title || _alloW2DT("games.ui.examples", "Examples"),       color: 'amber' },
    { id: 'nonEx', label: branches[3]?.title || _alloW2DT("games.ui.non_examples", "Non-Examples"),   color: 'rose' },
  ];
  const zones = {
    def:   branches[0]?.items || [],
    char:  branches[1]?.items || [],
    ex:    branches[2]?.items || [],
    nonEx: branches[3]?.items || [],
  };
  return (
    <MultiZoneSortGame
      data={{ zones }}
      zoneConfig={zoneConfig}
      layoutMode="grid-2x2"
      gameKey="frayerSort"
      gameLabel="Frayer Model Sort"
      topicTitle={topicTitle || data?.main || ''}
      captionText="Drag each item into the correct quadrant: Definition, Characteristics, Examples, or Non-Examples."
      onClose={onClose}
      playSound={playSound}
      onScoreUpdate={onScoreUpdate}
      onGameComplete={onGameComplete}
    />
  );
});

// ── SeeThinkWonderSortGame — wrapper ──
const SeeThinkWonderSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const branches = Array.isArray(data?.branches) ? data.branches : [];
  const zoneConfig = [
    { id: 'see',    label: branches[0]?.title || _alloW2DT("games.ui.see", "See"),    color: 'sky' },
    { id: 'think',  label: branches[1]?.title || _alloW2DT("games.ui.think", "Think"),  color: 'violet' },
    { id: 'wonder', label: branches[2]?.title || _alloW2DT("games.ui.wonder", "Wonder"), color: 'amber' },
  ];
  const zones = {
    see:    branches[0]?.items || [],
    think:  branches[1]?.items || [],
    wonder: branches[2]?.items || [],
  };
  return (
    <MultiZoneSortGame
      data={{ zones }}
      zoneConfig={zoneConfig}
      layoutMode="columns-3"
      gameKey="seeThinkWonderSort"
      gameLabel="See-Think-Wonder Sort"
      topicTitle={topicTitle || data?.main || ''}
      captionText="Sort each statement: is it something you can SEE (observation), THINK (inference), or WONDER (open question)?"
      onClose={onClose}
      playSound={playSound}
      onScoreUpdate={onScoreUpdate}
      onGameComplete={onGameComplete}
    />
  );
});

// ── StoryMapSortGame — wrapper. v1: classification (which stage does this belong to?). ──
// v2 (deferred): sequence ordering with arc visualization + drag-to-position.
const StoryMapSortGame = React.memo(({ data, onClose, playSound, onScoreUpdate, onGameComplete, topicTitle = "" }) => {
  const branches = Array.isArray(data?.branches) ? data.branches : [];
  const zoneConfig = [
    { id: 'exp',  label: branches[0]?.title || _alloW2DT("games.ui.exposition", "Exposition"),     color: 'cyan' },
    { id: 'rise', label: branches[1]?.title || _alloW2DT("games.ui.rising_action", "Rising Action"),  color: 'violet' },
    { id: 'clim', label: branches[2]?.title || _alloW2DT("games.ui.climax", "Climax"),         color: 'red' },
    { id: 'fall', label: branches[3]?.title || _alloW2DT("games.ui.falling_action", "Falling Action"), color: 'violet' },
    { id: 'res',  label: branches[4]?.title || _alloW2DT("games.ui.resolution", "Resolution"),     color: 'emerald' },
  ];
  const zones = {
    exp:  branches[0]?.items || [],
    rise: branches[1]?.items || [],
    clim: branches[2]?.items || [],
    fall: branches[3]?.items || [],
    res:  branches[4]?.items || [],
  };
  return (
    <MultiZoneSortGame
      data={{ zones }}
      zoneConfig={zoneConfig}
      layoutMode="arc-5"
      gameKey="storyMapSort"
      gameLabel="Story Map Sort"
      topicTitle={topicTitle || data?.main || ''}
      captionText="Sort each event into the correct stage of the narrative arc: Exposition, Rising Action, Climax, Falling Action, or Resolution."
      onClose={onClose}
      playSound={playSound}
      onScoreUpdate={onScoreUpdate}
      onGameComplete={onGameComplete}
    />
  );
});

// ── Test / host surface for the shared text helpers ────────────────────────
// The game components themselves are registered by _build_games_module.js.
// These are the pure functions above: exposed so the vitest suite can assert
// real Arabic / Chinese / Vietnamese / emoji inputs against them directly
// (an SSR render runs no effects, so it cannot reach any of this), and so the
// host can reuse the same token hygiene for the word search grid.
// Inject the hover stylesheet once, at module load. The games are rendered
// into the host's tree rather than a portal of their own, so there is no single
// component to hang it off; doing it here means it is present before the first
// game paints.
ensureGameHoverStyles();

window.AlloModules = window.AlloModules || {};
window.AlloModules.FillTheGapGame = FillTheGapGame;
window.AlloModules.GameTextUtils = {
  stripGameEmoji,
  firstGameEmoji,
  gameGraphemes,
  gameWordLetters,
  gameFoldAnswer,
  gameTermParts,
  gameScriptOf,
  gameScriptIsRtl,
  gameMinGridLength,
  gameNormalizeGridLetters,
  gameSameLanguage,
  gameResolveBaseLanguage,
  gameMatchUiLanguage,
  gameLanguageLabel,
  gameBcp47,
  canScrambleWord,
  scrambleWord,
  buildCrosswordWords,
  ensureGameHoverStyles,
  GAME_HOVER_CSS,
  vocabCloseMeaning,
  vocabArticleOnset,
  vocabBlankArticle,
  vocabBalancedPick,
  selectDetectiveDistractors,
};
window.AlloModules.VocabDistractorChecks = {
  vocabCleanLine,
  vocabContentWords,
  vocabCloseMeaning,
  vocabHasWord,
  vocabNamesWord,
  vocabSameFamily,
  vocabArticleOnset,
  vocabBlankArticle,
  vocabBalancedPick,
  selectDetectiveDistractors,
};
window.AlloModules.SequenceBuilderUtils = {
  normalizeSequenceStructureType,
  normalizeTimelineData,
  indexTimelineItems,
  buildSequenceGraph,
  evaluateSequenceOrder,
  createSequenceDerangement,
  computeSequenceHintMove,
  normalizeSequenceStepReasons,
};
