// Student lines for teaching one sound after an error in Packets (Practice and Dynamic check).
// One short line per core sound label (the 46 labels of word_sounds_phonemes_en.js), saying how
// to make the sound, a key word that has it, and the sounds it is most often confused with.
// Runs without AI. No accounts. No network. Exposes window.AlloSoundTeachLines / module.exports.
//
// The lines are first drafts written from the tips in phoneme_bank_data.js (PHONEME_GUIDE),
// reworded for students and for being spoken aloud. A teacher or speech-language pathologist
// should read them before they are recorded or voiced.
//
// Audio: every line in SAY, every KEY word and every FRAME line is meant to be pre-generated once
// (Kokoro) and checked by ear, then carried in the packet like other clips. The sound itself always
// comes from the recorded single-sound clip, never from text-to-speech.
(function (root) {
  'use strict';

  // label -> { say, key }. "say" is spoken right after the sound plays once.
  var LINES = Object.freeze({
    a: { say: 'Open your mouth wide.', key: 'apple' },
    e: { say: 'Open your mouth a little and smile a bit.', key: 'egg' },
    i: { say: 'Smile a little and keep it short.', key: 'igloo' },
    o: { say: 'Open your mouth tall and round.', key: 'octopus' },
    u: { say: 'Relax your mouth and make a short, low sound.', key: 'up' },
    ay: { say: 'Say the name of the letter A.', key: 'cake' },
    ee: { say: 'Smile wide and say the name of the letter E.', key: 'tree' },
    ie: { say: 'Say the name of the letter I.', key: 'kite' },
    oa: { say: 'Round your lips and say the name of the letter O.', key: 'boat' },
    oo: { say: 'Push your lips out, small and round.', key: 'moon' },
    oo_short: { say: 'Round your lips a little and keep it short.', key: 'book' },
    oy: { say: 'Start with aw, then slide to ee.', key: 'boy' },
    ow: { say: 'Open wide, then close your lips round, like you bumped your toe.', key: 'cow' },
    aw: { say: 'Drop your jaw and open your mouth long.', key: 'saw' },
    ar: { say: 'Open wide, then pull your tongue back for the r.', key: 'car' },
    or: { say: 'Round your lips, then pull your tongue back for the r.', key: 'corn' },
    er: { say: 'Pull your tongue back and make a little growl.', key: 'her' },
    ir: { say: 'Pull your tongue back and make a little growl.', key: 'bird' },
    ur: { say: 'Pull your tongue back and make a little growl.', key: 'turn' },
    air: { say: 'Start with eh, then pull your tongue back for the r.', key: 'chair' },
    ear: { say: 'Start with ee, then pull your tongue back for the r.', key: 'ear' },
    schwa: { say: 'Relax everything and say a tiny uh.', key: 'sofa' },
    b: { say: 'Lips together, then pop them open. Turn your voice on.', key: 'ball' },
    ch: { say: 'Lips forward, then a quick push of air.', key: 'chip' },
    d: { say: 'Tap your tongue behind your top teeth. Turn your voice on.', key: 'dog' },
    dh: { say: 'Tongue between your teeth. Turn your voice on so it buzzes.', key: 'this' },
    f: { say: 'Top teeth on your bottom lip. Blow air.', key: 'fish' },
    g: { say: 'Lift the back of your tongue. Turn your voice on.', key: 'gum' },
    h: { say: 'Open your mouth and breathe out, like fogging a window.', key: 'hat' },
    j: { say: 'Lips forward, then a quick push. Turn your voice on.', key: 'jam' },
    k: { say: 'Lift the back of your tongue, then a puff of air. No voice.', key: 'kite' },
    l: { say: 'Put the tip of your tongue up behind your top teeth.', key: 'leg' },
    m: { say: 'Lips together and hum.', key: 'map' },
    n: { say: 'Tongue up behind your top teeth. Hum through your nose.', key: 'net' },
    ng: { say: 'Lift the back of your tongue. Hum through your nose.', key: 'ring' },
    p: { say: 'Lips together, then pop them open with a puff of air.', key: 'pig' },
    r: { say: 'Round your lips a little and pull your tongue back.', key: 'red' },
    s: { say: 'Teeth close together. Hiss like a snake.', key: 'sun' },
    sh: { say: 'Lips forward. Make a quiet sound, like you are shushing.', key: 'ship' },
    t: { say: 'Tap your tongue behind your top teeth. A puff of air, no voice.', key: 'top' },
    th: { say: 'Tongue between your teeth. Blow air, no voice.', key: 'thumb' },
    v: { say: 'Top teeth on your bottom lip. Turn your voice on so it buzzes.', key: 'van' },
    w: { say: 'Make your lips small and round, then open them.', key: 'web' },
    y: { say: 'Smile and push the middle of your tongue up.', key: 'yes' },
    z: { say: 'Teeth close together. Buzz like a bee.', key: 'zoo' },
    zh: { say: 'Lips forward like shushing, and turn your voice on.', key: 'treasure' },
  });

  // label -> labels it is most often confused with. Taken from PHONEME_GUIDE.confusesWith
  // (bank keys mapped to core labels), made two-way, plus the short-vowel pairs that are
  // commonly confused (e/i, a/e, o/u). Used only to decide whether to contrast two sounds.
  var CONFUSIONS = (function () {
    var pairs = [
      ['a', 'ay'], ['e', 'ee'], ['i', 'ie'], ['o', 'oa'], ['u', 'oo'], ['oo', 'oo_short'],
      ['schwa', 'u'], ['aw', 'o'], ['ow', 'oa'], ['ar', 'or'], ['er', 'ir'], ['er', 'ur'], ['ir', 'ur'],
      ['air', 'ar'], ['ear', 'er'], ['sh', 'ch'], ['th', 'dh'], ['ng', 'n'], ['zh', 'sh'],
      ['b', 'p'], ['d', 't'], ['f', 'v'], ['g', 'k'], ['j', 'ch'], ['l', 'r'], ['m', 'n'],
      ['r', 'w'], ['s', 'z'], ['th', 'f'], ['oy', 'ow'], ['h', 'f'], ['y', 'w'],
      ['e', 'i'], ['a', 'e'], ['o', 'u'],
    ];
    var out = {};
    pairs.forEach(function (p) {
      (out[p[0]] = out[p[0]] || []).push(p[1]);
      (out[p[1]] = out[p[1]] || []).push(p[0]);
    });
    Object.keys(out).forEach(function (k) { out[k] = Object.freeze(out[k].sort()); });
    return Object.freeze(out);
  })();

  // Fixed lines, said around the sound and the tip (and pre-generated with the rest).
  var FRAME = Object.freeze({
    learnSound: "Let's learn this sound.",
    picked: 'You picked',
    listen: 'Listen.',
    like: 'like',
    sayWithMe: 'Say it with me.',
    yourTurn: 'Your turn.',
    showMe: 'Now show me on your own.',
  });

  // Every text to pre-generate as audio, once each, in a stable order.
  function audioTexts() {
    var seen = Object.create(null), list = [];
    var add = function (t) { if (t && !seen[t]) { seen[t] = true; list.push(t); } };
    Object.keys(FRAME).forEach(function (k) { add(FRAME[k]); });
    Object.keys(LINES).forEach(function (k) { add(LINES[k].say); add(LINES[k].key); });
    return list;
  }

  var api = { LINES: LINES, CONFUSIONS: CONFUSIONS, FRAME: FRAME, audioTexts: audioTexts };
  if (root) root.AlloSoundTeachLines = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
