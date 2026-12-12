'use strict';

const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const previous = require('./reader_previous.json');

// Common spellings include measurement units, technical names and cognates.
const shared = {
  'immersive.pixels_short': ['acholi', 'chin_falam', 'chin_hakha', 'dutch', 'esperanto', 'french', 'french_canadian', 'german', 'haitian_creole', 'hausa', 'hmong', 'igbo', 'indonesian', 'italian', 'karen', 'kinyarwanda', 'kirundi', 'latin', 'lingala', 'marshallese', 'polish', 'portuguese_angola', 'portuguese_brazil', 'portuguese_portugal', 'romanian', 'somali', 'spanish_castilian', 'spanish_latin_america', 'swahili', 'tagalog', 'yoruba'],
  'immersive.teleprompter': ['dutch', 'german', 'indonesian', 'polish', 'portuguese_brazil', 'romanian', 'tagalog', 'turkish'],
  'immersive.cinematic_crawl': ['dutch', 'german', 'indonesian', 'polish', 'portuguese_brazil', 'romanian', 'tagalog', 'turkish'],
  'immersive.theme_contrast': ['dutch', 'romanian'],
  'immersive.palette_label': ['french', 'french_canadian'],
  'immersive.anchor_orange': ['french', 'french_canadian', 'german'],
  'immersive.pos.verb': ['german', 'romanian'],
  'immersive.pos.adv': ['german', 'romanian'],
  'immersive.pos.none': ['german', 'romanian'],
  'immersive.font': ['romanian']
};

mergeReviewedUI({
  name: 'reader', count: 165,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  validate({ slug, translations, entries }) {
    const t = key => translations['immersive.' + key];
    const distinct = (...keys) => {
      const names = keys.map(key => t(key).normalize('NFC').trim().toLowerCase());
      assert.equal(new Set(names).size, names.length, slug + ' ambiguous ' + keys.join(', '));
    };
    distinct('punctuation_on', 'punctuation_off');
    distinct('anchor_red', 'anchor_blue', 'anchor_green', 'anchor_purple', 'anchor_orange', 'anchor_pink', 'anchor_teal');
    distinct('pause_teleprompter', 'play_teleprompter', 'restart_teleprompter');
    distinct('flat_view', 'tilt_view');
    distinct('pad_on', 'pad_muted');
    distinct('recording_saving', 'recording_saved', 'recording_save_failed');
    distinct('preview_this_take', 'stop_take_preview', 'discard_recording', 'download_recording', 'retry_recording_save');
    distinct('download_started', 'download_failed');
    distinct('stop_recording', 'record_sentence', 'cancel_microphone_request');
    distinct('prev_sentence', 'next_sentence');
    distinct('prepare_readaloud', 'readaloud_saved', 'saving_readaloud');
    distinct('crawl_keys', 'crawl_keys_basic');
    distinct('karaoke_keys', 'karaoke_keys_basic');
    // Translated key names like Espace, Entrée, and Échap are valid.
    for (const [key, original] of entries) {
      const value = translations[key];
      assert(original !== value || shared[key]?.includes(slug), slug + ' English copy at ' + key);
      for (const literal of original.match(/Kokoro|Lexend|3D|\b[RMPF]\b|\+\/−|←|→|↑|↓|\[ \]/g) || []) {
        assert(value.includes(literal), slug + ' missing ' + literal + ' at ' + key);
      }
      if (key.endsWith('_basic')) {
        // A word like Igbo "Pịa" begins with a letter, not a P shortcut.
        assert(!/(?<![\p{L}\p{M}])[RMPF](?![\p{L}\p{M}])|\[ \]/u.test(value),
          slug + ' disabled shortcut advertised by ' + key);
      }
    }
    assert(/2 (?:MB|Mo|МБ)/.test(t('recording_limit')), slug + ' recording size');
  }
});
