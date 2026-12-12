'use strict';

const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const previous = require('./present_previous.json');

// 'QR' is an international abbreviation. Several other short labels have
// the same spelling in English and the local language.
const shared = {
  'session.code_placeholder': ['dutch', 'french', 'french_canadian', 'german'],
  'live_share.live_short': ['dutch', 'german'],
  'live_share.direct': ['dutch'],
  'live_lesson.votes': ['french', 'french_canadian'],
  'live_lesson.ui.interaction': ['french', 'french_canadian'],
  'live_signals.button': ['french', 'french_canadian', 'german'],
  'live_aac.symbol': ['german', 'polish']
};

function numbers(value) {
  const zeroes = ['٠', '۰', '०', '০', '૦', '၀', '០'];
  const ascii = value.replace(/\p{Nd}/gu, digit => {
    for (const zero of zeroes) {
      const d = digit.codePointAt(0) - zero.codePointAt(0);
      if (d >= 0 && d <= 9) return String(d);
    }
    return digit;
  });
  return (ascii.match(/[0-9]+/g) || []).join('.');
}

mergeReviewedUI({
  name: 'present', count: 436,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  validate({ slug, translations: t, entries }) {
    for (const [key, original] of entries) {
      const value = t[key];
      assert(value !== original || key === 'live_share.dock_qr_short' || shared[key]?.includes(slug),
        slug + ' English copy at ' + key);
      for (const token of original.match(/AlloFlow|Firebase|Gemini|WebSocket|Cloudflare|TURN|JSON|ICE|CSV|HTML|Canvas|services\/live-share-matchmaker|wss:\/\//g) || []) {
        assert(value.includes(token), slug + ' missing ' + token + ' at ' + key);
      }
    }
    for (const key of ['session.error_invalid_code', 'session.join_instructions', 'session.code_ready']) {
      assert(numbers(t[key]) === '5' || (slug === 'latin' && /\bquinque\b/i.test(t[key]) && !numbers(t[key])),
        slug + ' live class codes have five characters at ' + key);
    }
    for (const [id, seconds] of [['fast', '0.9'], ['medium', '1.4'], ['slow', '2.2']]) {
      assert.equal(numbers(t['live_aac.scan_' + id]), seconds, slug + ' AAC ' + id);
    }
    // Hindi uses the distributive “25-25” to mean batches of 25.
    const batch = t['live_lesson.companion_selection_hint'];
    assert.equal(numbers(slug === 'hindi' ? batch.replace('25-25', '25') : batch), '25', slug + ' batch size');
    const distinct = (prefix, ...keys) => {
      const messages = keys.map(k => t[prefix + '.' + k]);
      assert(messages.every(Boolean) && new Set(messages).size === keys.length, slug + ' ' + keys.join('/'));
    };
    distinct('session_modal', 'qr_ready', 'qr_loading');
    distinct('session_modal', 'tab_personal_ai', 'generation_off');
    distinct('session_modal', 'no_evidence', 'partial_evidence', 'catch_up', 'growth');
    distinct('live_connection', 'connected', 'connecting', 'retrying', 'failed', 'access', 'sign_in');
    distinct('live_aac', 'next_page', 'previous_page');
    distinct('live_aac', 'start_scanning', 'stop_scanning');
    distinct('live_share', 'lock_room', 'unlock_room');
    distinct('live_share', 'resume_screens', 'pause_screens');
    distinct('live_share', 'copy_student_link', 'copy_invite_pin');
    distinct('session', 'teacher_paced', 'student_paced');
  }
});
