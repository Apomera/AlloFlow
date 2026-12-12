'use strict';

// Run from the project root. Preview by default, --apply to merge, --check
// to compare the shipped packs and their mirrors. Drafts contain additions
// and reviewed corrections only. Never overwrite an intervening language edit.
const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const previous = require('./startup_previous.json');

mergeReviewedUI({
  name: 'startup',
  count: 160,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  validate({ slug, draft, translations, entries }) {
    const lp = key => translations['launch_pad.' + key];
    const distinct = (...keys) => {
      const values = keys.map(k => lp(k)?.normalize('NFC').toLowerCase().trim());
      assert(values.every(Boolean) && new Set(values).size === keys.length, slug + ' ambiguous ' + keys.join(', '));
    };
    distinct('mic_gate_saved', 'mic_gate_partial', 'mic_gate_failed', 'mic_gate_empty', 'mic_gate_student');
    distinct('mic_gate_cancel', 'mic_gate_confirm', 'mic_gate_anyway');
    distinct('voice_access_ready_status', 'voice_access_active_status', 'voice_access_denied_status', 'voice_access_starting_status');
    distinct('voice_access_enable', 'voice_access_retry', 'voice_access_skip');
    distinct('voice_access_desc', 'voice_access_optional');
    distinct('ui.download_whisper', 'ui.download_kokoro');
    distinct('model_failed', 'model_unavailable');
    assert(!/[%٪％]/.test(lp('model_downloading')), slug + ' percent is formatted by the UI');
    for (const [key, original] of entries) {
      const value = translations[key];
      const identical = (slug === 'french' && key === 'launch_pad.direct_eyebrow') ||
        (slug === 'tagalog' && key === 'launch_pad.voice_access_title');
      assert(identical || original !== value, slug + ' English copy at ' + key);
      if (!Object.hasOwn(draft, key)) continue;
      for (const name of original.match(/Whisper|Kokoro|AlloFlow|Gemini Canvas|iPhone|iPad/g) || []) {
        assert(value.includes(name), slug + ' missing ' + name + ' at ' + key);
      }
    }
  }
});
