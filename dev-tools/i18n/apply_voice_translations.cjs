'use strict';

// The guide explains each action in the UI language. Recognizer phrases are
// supplied separately by the command registry, never read from a language pack.
const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');

// Native decimal digits are valid in descriptions, e.g. १५ minutes in Nepali.
const digits = new Map();
for (const numberingSystem of ['latn', 'arab', 'arabext', 'beng', 'deva', 'gujr', 'guru', 'knda',
  'khmr', 'laoo', 'mlym', 'mymr', 'tamldec', 'telu', 'thai']) {
  const formatter = new Intl.NumberFormat('en', { numberingSystem });
  for (let n = 0; n <= 9; n++) digits.set(formatter.format(n), String(n));
}
const numbers = text => (text.normalize('NFKC').match(/\p{Nd}+/gu) || [])
  .map(value => value.replace(/\p{Nd}/gu, digit => digits.get(digit) ?? digit));

function validateGuide({ slug, translations, entries }) {
  for (const [key, original] of entries) {
    assert(translations[key] !== original, slug + ' English copy at ' + key);
    for (const name of original.match(/Whisper|Gemini|AlloFlow|Web Audio|iPhone|iPad|PDF|XP|QR|URL|API/g) || []) {
      assert(translations[key].includes(name), slug + ' missing ' + name + ' at ' + key);
    }
    assert.deepEqual(numbers(translations[key]), numbers(original), slug + ' number mismatch at ' + key);
  }
  return (...keys) => {
    const labels = keys.map(key => translations['voice.' + key]?.normalize('NFC').trim().toLowerCase());
    assert(labels.every(Boolean) && new Set(labels).size === keys.length, slug + ' ambiguous ' + keys.join(', '));
  };
}

mergeReviewedUI({
  name: 'voice-panel', count: 95,
  validate(batch) {
    const distinct = validateGuide(batch);
    distinct('listening_badge', 'speaking_badge', 'processing_badge', 'paused_badge', 'starting_badge');
    distinct('pause_minutes', 'pause_seconds');
    distinct('engine_test', 'engine_local_browser', 'engine_cloud');
    distinct('audio_check', 'audio_in_browser', 'audio_provider');
    distinct('confirm_title', 'check_title');
    distinct('screen.save', 'screen.student_submit');
    distinct('review_ai', 'review_delivery');
  }
});

mergeReviewedUI({
  name: 'voice-actions', count: 117,
  validate(batch) {
    const compare = validateGuide(batch);
    const distinct = (...keys) => compare(...keys.map(key => 'actions.' + key));
    distinct('save_and_close', 'discard_and_close');
    distinct('keep_session_open', 'end_session_now');
    distinct('submit_now', 'save_now', 'save_lesson_only');
    distinct('current_resource_only', 'whole_workspace');
    distinct('start_timer', 'pause_timer', 'close_timer');
    distinct('louder', 'quieter');
    distinct('speak_faster', 'speak_slower', 'normal_voice_speed');
    distinct('scroll_up', 'scroll_down', 'scroll_to_top');
    distinct('pause_voice', 'stop_listening');
    distinct('read_messages', 'clear_messages');
    distinct('i_m_ready', 'i_m_stuck');
    distinct('export_storybook', 'export_text_only');
  }
});
