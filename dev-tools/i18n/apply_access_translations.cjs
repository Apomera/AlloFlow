'use strict';

// Speech setup, dictation, reading settings, role choice and student entry.
// Compare against exact previous wording before updating an existing label.
const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const previous = require('./access_previous.json');
const technicalLabels = new Set([
  'speech_setup.engine_gemini', 'speech_setup.tier_line', 'settings.text.modern_sub',
  'speech_setup.ui.gemini_audio', 'speech_setup.tier_tiny', 'speech_setup.tier_base', 'speech_setup.tier_small'
]);

mergeReviewedUI({
  name: 'access',
  count: 266,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  validate({ slug, draft, translations, entries }) {
    const distinct = (prefix, ...keys) => {
      const values = keys.map(k => translations[prefix + '.' + k]?.normalize('NFC').toLowerCase().trim());
      assert(values.every(Boolean) && new Set(values).size === keys.length, slug + ' indistinguishable ' + keys.join(', '));
    };
    distinct('speech_setup', 'mic_blocked', 'mic_busy', 'mic_missing', 'mic_failed');
    distinct('speech_setup', 'engine_whisper', 'engine_browser', 'engine_gemini', 'engine_off');
    distinct('speech_setup', 'summary_ready', 'summary_browser', 'summary_gemini', 'summary_off');
    distinct('speech_setup', 'download_failed_network', 'download_failed_storage');
    distinct('speech_setup', 'test_stop', 'test_start', 'test_again');
    distinct('reading_settings', 'ruler_1', 'ruler_3', 'ruler_5');
    distinct('dictation', 'cleanup_text_only', 'crosscheck_disclosure');
    distinct('modals.entry', 'cmd_cancel', 'cmd_describe', 'cmd_list_actions', 'cmd_randomize_codename', 'cmd_start_new_work');
    for (const [key, original] of entries) {
      const value = translations[key];
      const cognate = (slug === 'french' || slug === 'french_canadian') &&
        (key === 'roles.parent' || key === 'settings.animations');
      assert(value !== original || cognate || technicalLabels.has(key), slug + ' English copy at ' + key);
      if (!Object.hasOwn(draft, key)) continue;
      for (const token of original.match(/huggingface\.co|hf\.co|cdn\.jsdelivr\.net|AlloFlow|Gemini|Whisper|iPhone|iPad/g) || []) {
        assert(value.includes(token), slug + ' missing ' + token + ' at ' + key);
      }
    }
  }
});
