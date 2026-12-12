'use strict';

// Shared activity controls. Validate both new labels and the older actions
// that tools already use. Run without flags for a read-only preview.
const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const previous = require('./controls_previous.json');
const cognates = {
  'common.activity_controls.badges': ['dutch'],
  'common.activity_controls.no': ['italian', 'spanish_castilian', 'spanish_latin_america'],
  'common.score': ['dutch', 'french'],
  'common.volume': ['dutch', 'french', 'french_canadian', 'indonesian', 'italian',
    'portuguese_angola', 'portuguese_brazil', 'portuguese_portugal'],
  'common.question': ['french', 'french_canadian'],
  'common.correct': ['french', 'french_canadian'],
  'common.pause': ['french', 'french_canadian']
};

mergeReviewedUI({
  name: 'controls',
  count: 120,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  validate({ slug, translations, entries }) {
    const distinct = (prefix, ...keys) => {
      const values = keys.map(k => translations[prefix + '.' + k]?.normalize('NFC').trim().toLowerCase());
      assert(values.every(Boolean) && new Set(values).size === keys.length, slug + ' ambiguous ' + keys.join(', '));
    };
    const activity = 'common.activity_controls';
    distinct(activity, 'yes', 'no');
    distinct(activity, 'move_left', 'move_right', 'rotate_left', 'rotate_right');
    distinct(activity, 'show_answer', 'hide_answer', 'show_hint', 'check');
    distinct(activity, 'start_quiz', 'end_quiz');
    distinct(activity, 'recorded', 'not_recorded');
    distinct(activity, 'next_round', 'next_question');
    distinct('common', 'show', 'hide');
    distinct('common', 'move_up', 'move_down');
    distinct('common', 'expand', 'collapse');
    distinct('common', 'undo', 'redo');
    distinct('common', 'start', 'stop');
    distinct('common', 'next', 'previous');
    distinct('common', 'pause', 'play');
    distinct('common', 'save', 'delete');
    for (const [key, original] of entries) {
      const value = translations[key];
      assert(value !== original || cognates[key]?.includes(slug), slug + ' English copy at ' + key);
      const type = original.match(/^Export (CSV|PNG|JSON)$/)?.[1];
      if (type) assert(value.includes(type), slug + ' missing ' + type + ' at ' + key);
    }
  }
});
