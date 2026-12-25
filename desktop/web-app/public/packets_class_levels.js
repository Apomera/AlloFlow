// Class practice only. The numbers are maximum choices, or extra sound tiles for segmentation.
(function (root) {
  'use strict';
  const order = ['guided', 'easy', 'medium', 'stretch', 'all'];
  const sounds = { guided: 2, easy: 3, medium: 4, stretch: 5, all: 6 };
  const rules = {
    isolation: sounds, blending: sounds,
    segmentation: { guided: 0, easy: 1, medium: 2, stretch: 3, all: 5 },
    rhyming: { guided: 2, easy: 3, medium: 4, all: 5 },
    missing_letter: { guided: 2, easy: 3, medium: 4 },
    mapping: { guided: null, medium: null },
    spelling_bee: { guided: null, medium: null },
    vocab_meaning: { guided: 2, easy: 3, medium: 4 },
    math_ccc: { medium: null, all: null },
    math_rehearsal: { guided: null, medium: null, all: null },
    math_comp_practice: { guided: null, medium: null, all: null },
    missing_number: { guided: null, medium: null, all: null }
  };
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function levels(focus) {
    return has(rules, focus) ? Object.keys(rules[focus]) : [];
  }
  function effective(focus, difficulty) {
    const available = levels(focus);
    if (!available.length) return '';
    const requested = order.indexOf(order.includes(difficulty) ? difficulty : 'medium');
    const distance = id => Math.abs(order.indexOf(id) - requested);
    return available.reduce((best, id) => distance(id) <= distance(best) ? id : best);
  }
  function limit(focus, difficulty) {
    const level = effective(focus, difficulty);
    return level ? rules[focus][level] : null;
  }
  function describe(focus, difficulty) {
    const level = effective(focus, difficulty), n = limit(focus, level);
    switch (focus) {
      case 'isolation': {
        const position = n <= 3 ? 'the first sound' : n <= 5 ? 'the first or last sound' : 'a sound anywhere in the word';
        const ex = n <= 2 ? 'cat → /k/ or /m/' : n <= 3 ? 'cat → /k/, /m/, or /s/' : n <= 5 ? 'cat → first or last sound from ' + n + ' choices' : 'cat → any sound from ' + n + ' choices';
        return 'Find ' + position + ' with up to ' + n + ' choices (choice support; example: ' + ex + ').';
      }
      case 'blending': return 'Blend the sounds and choose from up to ' + n + ' words (choice support; example: /k/ /a/ /t/ → pick from ' + n + ' words).';
      case 'segmentation': return n
        ? 'Build the word with up to ' + n + ' extra sound ' + (n === 1 ? 'tile' : 'tiles') + ' (tile support; example: cat → 3 word tiles + ' + n + ' extra).'
        : 'Use only the sound tiles in the word, 0 extra tiles (tile support; example: cat → /k/ /a/ /t/).';
      case 'rhyming': return 'Find the rhyme among up to ' + n + ' words (choice support; example: cat → hat among ' + n + ' choices).';
      case 'missing_letter': return 'Choose the missing letter from up to ' + n + ' letters (choice support; example: c_t → a among ' + n + ' letters).';
      case 'mapping': return level === 'guided'
        ? 'Hear each sound with a guided cue before matching its letter spelling tile (orthographic mapping; example: ship → sh · i · p).'
        : 'Match each sound in order to its letter spelling tile without guided cues (orthographic mapping; example: ship → sh · i · p).';
      case 'spelling_bee': return level === 'guided'
        ? 'Listen to each word with guided sound cues and type or tap the letters in order with per-letter feedback.'
        : 'Listen to each word and type or tap the letters in order with per-letter feedback.';
      case 'vocab_meaning': return 'Choose from ' + n + ' meanings (choice support; example: orbit → path around a star among ' + n + ' choices).';
      case 'math_ccc': return level === 'all'
        ? 'Answer from memory first before seeing the fact (example: 7 + 5 = ___).'
        : 'Study the fact with its answer first, then cover and type it (example: 7 + 5 = 12, then cover and try).';
      case 'math_rehearsal': return level === 'guided'
        ? 'Incremental rehearsal with guided study models before mixing new facts with already-known facts.'
        : level === 'all'
          ? 'Incremental rehearsal emphasizing independent retrieval across mixed new and already-known facts.'
          : 'Incremental rehearsal mixing new facts with already-known facts (study + interleaved retrieval).';
      case 'math_comp_practice': return level === 'guided'
        ? 'Untimed multi-digit and secondary computation practice with immediate feedback and step retry support (example: 48 + 37 = ___).'
        : level === 'all'
          ? 'Independent multi-digit and secondary computation challenge with immediate feedback (example: 24 × 13 = ___).'
          : 'Standard multi-digit and secondary computation practice with immediate feedback (example: 48 + 37 = ___).';
      case 'missing_number': return level === 'guided'
        ? 'Solve guided missing-number equations with the blank in the second operand position (example: 7 + __ = 12).'
        : level === 'all'
          ? 'Solve mixed missing-number and inverse-operation equations in any position (example: __ − 6 = 8).'
          : 'Solve missing-number and pre-algebra equations across operations (example: __ + 8 = 14).';
      case 'read_along': return 'Read the full passage at your own pace with sentence highlighting.';
      case 'syllable_counting': return 'Count the syllables in each word (example: sunset → 2 beats).';
      default: return '';
    }
  }
  const api = { levels, effective, describe, limit };
  if (root) root.AlloPacketClassLevels = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : null);
