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
    missing_number: { guided: null, medium: null, all: null },
    math_visual_routine: { guided: null, medium: null, all: null },
    math_secondary: { guided: null, medium: null, all: null },
    manip_base_ten: { guided: null, medium: null, all: null },
    manip_fraction_bars: { guided: null, medium: null, all: null },
    manip_number_line: { guided: null, medium: null, all: null },
    manip_balance_scale: { guided: null, medium: null, all: null },
    manip_clock: { guided: null, medium: null, all: null },
    manip_area_model: { guided: null, medium: null, all: null },
    morphology: { guided: 2, easy: 3, medium: 4, stretch: 5 },
    grammar: { guided: 2, easy: 3, medium: 4 },
    comprehension: { guided: 2, easy: 3, medium: 4 },
    maze: { guided: 3, easy: 3, medium: 3, stretch: 3 }
  };
  const SECONDARY_PRESETS = Object.freeze([
    Object.freeze({
      id: 'morphology',
      label: 'Multisyllabic Words & Morphology',
      gradeBand: '6-12',
      href: 'packets-morphology.html',
      defaultDifficulty: 'medium',
      description: 'Peel prefixes, roots, and suffixes, match morpheme meanings, and transfer multisyllabic words in context.'
    }),
    Object.freeze({
      id: 'grammar',
      label: 'Grammar & Academic Syntax',
      gradeBand: '6-12',
      href: 'packets-grammar.html',
      defaultDifficulty: 'medium',
      description: 'Build complex clauses, spot academic syntax structures, and edit short paragraphs.'
    }),
    Object.freeze({
      id: 'comprehension',
      label: 'Guided Comprehension',
      gradeBand: '6-12',
      href: 'packets-comprehension.html',
      defaultDifficulty: 'medium',
      description: 'Read grade 6–12 passages with evidence-spotlight checks, text-structure organizers, and strategy reflections.'
    }),
    Object.freeze({
      id: 'maze',
      label: 'Maze Reading (3-Min Check)',
      gradeBand: '6-12',
      href: 'packets-maze.html',
      defaultDifficulty: 'medium',
      description: 'Choose the best contextual word among 3 options inside a connected grade 6–12 passage.'
    })
  ]);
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
      case 'math_visual_routine': return level === 'guided'
        ? 'Visual math lesson with a worked visual model and guided step cues before independent tries.'
        : level === 'all'
          ? 'Retrieval-first visual math lesson: try each step independently before opening visual model cues.'
          : 'Standard visual math lesson with visual model cues on tricky steps and delayed return.';
      case 'math_secondary': return level === 'guided'
        ? 'Foundational Bridge track for Grades 6\u201312 math with worked step models and step-down rescue support.'
        : level === 'all'
          ? 'Stretch & Mastery track for Grades 6\u201312 math with multi-step independent problems across 3 strands.'
          : 'Core Builder track for Grades 6\u201312 math across rational operations, linear algebra, and geometry/data.';
      case 'manip_base_ten':
      case 'manip_fraction_bars':
      case 'manip_number_line':
      case 'manip_balance_scale':
      case 'manip_clock':
      case 'manip_area_model':
        return level === 'guided'
          ? 'Interactive visual math model with numeric labels shown while solving (scaffolded).'
          : level === 'all'
            ? 'Interactive visual math model with numeric labels kept hidden until finished (independent mastery).'
            : 'Interactive visual math model with anti-spoiler labels revealed after checking each item.';
      case 'read_along': return 'Read the full passage at your own pace with sentence highlighting.';
      case 'syllable_counting': return 'Count the syllables in each word (example: sunset → 2 beats).';
      case 'morphology': return 'Peel prefixes, roots, and suffixes and match morpheme meanings among up to ' + n + ' choices (Grades 6–12 word study).';
      case 'grammar': return 'Build academic clauses and choose the strongest sentence edit among up to ' + n + ' choices (Grades 6–12 syntax).';
      case 'comprehension': return 'Answer text-evidence and strategy questions among up to ' + n + ' choices after reading a Grades 6–12 passage.';
      case 'maze': return level === 'guided'
        ? 'Complete contextual 3-choice Maze items untimed with strategy prompts (Grades 6–12 reading comprehension).'
        : 'Complete contextual 3-choice Maze items across a connected Grades 6–12 passage (3-minute comprehension check).';
      default: return '';
    }
  }
  function getSecondaryPresets() {
    return SECONDARY_PRESETS.slice();
  }
  const api = { levels, effective, describe, limit, SECONDARY_PRESETS, getSecondaryPresets };
  if (root) root.AlloPacketClassLevels = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : null);
