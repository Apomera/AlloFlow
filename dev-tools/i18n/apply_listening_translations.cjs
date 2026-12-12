'use strict';

// Live recognition, spoken replies, microphone recovery and dictation.
// The runtime provides the words recognized by the confirmation grammar.
const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');

mergeReviewedUI({
  name: 'listening',
  count: 99,
  canReplace: (slug, key, old, draft) => slug === 'esperanto' && key === 'common.audio_stop' &&
    old === 'Halti sonon' && draft[key] === 'Ĉesigi la sonon',
  validate({ slug, translations, entries }) {
    const distinct = (...names) => {
      const values = names.map(k => translations['voice.' + k]?.normalize('NFC').trim().toLowerCase());
      assert(values.every(Boolean) && new Set(values).size === values.length, slug + ' ambiguous ' + names.join(', '));
    };
    distinct('audio_local', 'audio_browser', 'audio_gemini', 'audio_off');
    distinct('paused_microphone_off', 'paused_for_duration');
    distinct('microphone_permission_denied', 'microphone_busy', 'microphone_failed', 'microphone_not_detected');
    distinct('engine_browser', 'engine_whisper', 'engine_off', 'engine_gemini');
    distinct('downloading_multilingual', 'downloading_model_background');
    distinct('recognition_retry', 'recognition_failed');
    distinct('input_stopped', 'input_cancelled');
    distinct('dictation_stopped', 'dictation_finished');
    distinct('confirm_short', 'confirm_reply');
    distinct('microphone_resume_failed', 'microphone_turn_on_failed');
    for (const [key, original] of entries) {
      assert(translations[key] !== original, slug + ' English copy at ' + key);
      for (const name of original.match(/Hey Allo|AlloBot|Allo|Whisper|Gemini|MB/g) || []) {
        assert(translations[key].includes(name), slug + ' missing ' + name + ' at ' + key);
      }
    }
  }
});
