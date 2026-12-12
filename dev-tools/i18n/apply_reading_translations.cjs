'use strict';

const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');

// Some physical key names, a typeface and a few labels have the same
// spelling in the UI language. Translated key caps such as Échap are valid.
const shared = {
  'monospace': [
    'amharic',
    'kinyarwanda',
    'kirundi',
    'lingala',
    'pashto',
    'somali',
    'swahili',
    'tagalog'
  ],
  'sepia': [
    'dutch',
    'esperanto',
    'german',
    'kinyarwanda',
    'kirundi',
    'latin',
    'lingala',
    'polish',
    'romanian',
    'spanish_castilian',
    'spanish_latin_america',
    'swahili',
    'tagalog'
  ],
  'warm': [
    'dutch',
    'german'
  ],
  'warm_2': [
    'dutch',
    'german'
  ],
  'wpm': [
    'dutch',
    'somali'
  ],
  'diagnostics': [
    'french',
    'french_canadian'
  ],
  'pause': [
    'french',
    'french_canadian'
  ],
  'aqua': [
    'tagalog'
  ]
};
const previous = require('./reading_previous.json');

mergeReviewedUI({
  name: 'reading', count: 132, allowUnchanged: true,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  validate({ slug, translations, entries }) {
    const distinct = (prefix, ...names) => {
      const values = names.map(name => translations[prefix + '.' + name].normalize('NFC').trim().toLowerCase());
      assert.equal(new Set(values).size, names.length, slug + ' ambiguous ' + names.join(', '));
    };
    distinct('resource_read_aloud', 'pause', 'resume', 'stop', 'repeat');
    distinct('resource_read_aloud', 'save', 'cancel', 'read_cue', 'read_work', 'listen');
    distinct('resource_read_aloud', 'missing', 'stale', 'ready', 'corrupt');
    distinct('resource_nav', 'next', 'previous');
    distinct('resource_nav', 'show', 'hide');
    distinct('read_this_page', 'narration_on', 'narration_off');
    distinct('immersive_reader.ui', 'play', 'pause');
    for (const [key, source] of entries) {
      const value = translations[key];
      const field = key.split('.').pop();
      if (value === source) {
        assert(key.startsWith('immersive_reader.ui.') &&
          (['opendyslexic', 'home', 'end'].includes(field) || shared[field]?.includes(slug)),
          slug + ' English copy at ' + key);
      }
      for (const name of source.match(/Kokoro|NVDA|JAWS|VoiceOver|OpenDyslexic|Tab|RSVP|\b[RMP]\b|←|→/g) || []) {
        assert(value.includes(name), slug + ' missing ' + name + ' at ' + key);
      }
      if (source.includes('88')) {
        assert(/88|৮৮|۸۸|८८/u.test(value.normalize('NFKC')), slug + ' model size at ' + key);
      }
    }
    assert(translations['read_this_page.select_text_hint'].toLowerCase()
      .includes(translations['read_this_page.read_selection_button'].toLowerCase()), slug + ' selection label');
  }
});
