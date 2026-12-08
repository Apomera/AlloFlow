// Canonical copy of the Word Sounds teaching-focus rule. It is embedded, between the two marker lines below, in
// word_sounds_di_loader.js (the main app's lesson script) and packets-print-cards.js (the Packets Teacher script) by
// dev-tools/sync_word_sounds_teaching_focus.cjs. Edit this file, then run that tool. Do not edit the embedded copies.
// BEGIN TEACHING FOCUS RULE
// What a Word Sounds lesson is about, which words to teach first, and how a sound is written for a teacher.
// One rule for the main app's lesson script and the Packets Teacher script (word_sounds_teaching_focus.js).
function createWordSoundsTeachingFocus() {
  var own = function (obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); };
  // Vowel sounds: the app's sound labels, plus the vowel-team spellings a spelling estimate gives.
  var VOWEL_KEYS = Object.create(null);
  'a e i o u ay ee ie oa oo oo_short oy ow aw ar or er ir ur air ear ure schwa ou ai ea oi au ei ey ew oe ue igh'
    .split(' ').forEach(function (key) { VOWEL_KEYS[key] = true; });
  // The three sound labels that are not their own spelling, in words a teacher can read aloud.
  var SPOKEN = { oo_short: '/oo/ (as in book)', dh: '/th/ (as in this)', schwa: '/uh/' };
  function soundLabel(sound) {
    var key = String(sound == null ? '' : sound).trim().toLowerCase();
    return own(SPOKEN, key) ? SPOKEN[key] : '/' + key + '/';
  }
  // Written label -> sound label, for a page that plays a sound when its written label is pressed.
  function labelKeys() {
    var out = {};
    Object.keys(SPOKEN).forEach(function (key) { out[SPOKEN[key]] = key; });
    return out;
  }
  function isVowelSound(sound) { return !!VOWEL_KEYS[String(sound == null ? '' : sound)]; }
  // words: [{ sounds: [sound label], spellings: [letters] (optional, one for each sound, '' when not known),
  //           pattern: [true|false] (optional, one for each sound) }]
  // A sound carries a pattern in a word when it is a vowel, a two-letter sound (sh, ng) or spelled with more than one
  // letter (ck, ll, kn). A caller that classifies its own notation says so in pattern.
  // A focus sound carries a pattern in a third of the words, and in at least two. The sound decides: its spellings
  // are listed, they do not split the count.
  // options.chosenSound: the sound the words were picked for. When a word has it, it is the only focus.
  // Returns focus sounds (most words first), and the word order to teach in: most focus sounds first, then fewest
  // sounds, then list order. order holds positions in words.
  function plan(words, options) {
    var list = Array.isArray(words) ? words : [];
    var opts = options || {};
    var floor = Math.max(2, Math.ceil(list.length * 0.34));
    var stats = Object.create(null), keys = [];
    var soundsOf = function (w) { return (w && Array.isArray(w.sounds)) ? w.sounds : []; };
    list.forEach(function (w) {
      var seen = Object.create(null), seenPattern = Object.create(null), seenSpelling = Object.create(null);
      soundsOf(w).forEach(function (sound, j) {
        var key = String(sound == null ? '' : sound);
        if (!key) return;
        if (!stats[key]) { stats[key] = { sound: key, wordCount: 0, patternCount: 0, spellings: Object.create(null), spelled: [] }; keys.push(key); }
        var st = stats[key];
        if (!seen[key]) { seen[key] = true; st.wordCount++; }
        var letters = (w.spellings && typeof w.spellings[j] === 'string') ? w.spellings[j] : '';
        var carries = Array.isArray(w.pattern) ? !!w.pattern[j]
          : (isVowelSound(key) || key.length > 1 || letters.replace(/_/g, '').length > 1);
        if (!carries) return;
        if (!seenPattern[key]) { seenPattern[key] = true; st.patternCount++; }
        if (!letters || seenSpelling[key + ' ' + letters]) return;
        seenSpelling[key + ' ' + letters] = true;
        if (!st.spellings[letters]) { st.spellings[letters] = 0; st.spelled.push(letters); }
        st.spellings[letters]++;
      });
    });
    var chosen = String(opts.chosenSound == null ? '' : opts.chosenSound);
    if (chosen && !stats[chosen]) chosen = '';
    var focusKeys = chosen ? [chosen] : keys.filter(function (key) { return stats[key].patternCount >= floor; })
      .sort(function (a, b) { return (stats[b].patternCount - stats[a].patternCount) || (a < b ? -1 : (a > b ? 1 : 0)); });
    var isFocus = Object.create(null);
    focusKeys.forEach(function (key) { isFocus[key] = true; });
    var order = list.map(function (w, i) {
      var sounds = soundsOf(w);
      return { i: i, count: sounds.length, score: sounds.filter(function (sound) { return !!isFocus[String(sound == null ? '' : sound)]; }).length };
    }).sort(function (a, b) { return (b.score - a.score) || (a.count - b.count) || (a.i - b.i); })
      .map(function (row) { return row.i; });
    var focus = focusKeys.map(function (key) {
      var st = stats[key];
      return {
        sound: key,
        wordCount: st.wordCount,
        spellings: st.spelled.slice().sort(function (a, b) { return (st.spellings[b] - st.spellings[a]) || (a < b ? -1 : (a > b ? 1 : 0)); })
          .map(function (letters) { return { letters: letters, wordCount: st.spellings[letters] }; })
      };
    });
    return { floor: floor, focusKeys: focusKeys, focus: focus, order: order };
  }
  return { plan: plan, soundLabel: soundLabel, labelKeys: labelKeys, isVowelSound: isVowelSound };
}
// END TEACHING FOCUS RULE
if (typeof module !== 'undefined' && module.exports) module.exports = createWordSoundsTeachingFocus;
