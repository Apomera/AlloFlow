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
    vocab_meaning: { guided: 2, easy: 3, medium: 4 },
    math_ccc: { medium: null, all: null }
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
        return 'Find ' + position + ' with up to ' + n + ' choices.';
      }
      case 'blending': return 'Blend the sounds and choose from up to ' + n + ' words.';
      case 'segmentation': return n ? 'Build the word with up to ' + n + ' extra sound ' + (n === 1 ? 'tile.' : 'tiles.') : 'Use only the sound tiles in the word.';
      case 'rhyming': return 'Find the rhyme among up to ' + n + ' words.';
      case 'missing_letter': return 'Choose the missing letter from up to ' + n + ' letters.';
      case 'vocab_meaning': return 'Choose from ' + n + ' meanings.';
      case 'math_ccc': return level === 'all' ? 'Recall the answer before seeing it.' : 'Study the answer before trying it from memory.';
      case 'read_along': return 'Read the full passage at your own pace.';
      case 'syllable_counting': return 'Count the syllables in each word.';
      default: return '';
    }
  }
  const api = { levels, effective, describe, limit };
  if (root) root.AlloPacketClassLevels = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : null);
