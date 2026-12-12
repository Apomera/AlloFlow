'use strict';

// Review the three phases together: joining a class, conducting a lesson,
// and deciding what to retain after the session ends.
const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const previous = require('./room_previous.json');
const sharedLabels = {
  'end_session.kind_pictionary': ['arabic', 'dutch', 'esperanto', 'french', 'french_canadian', 'german', 'haitian_creole', 'igbo', 'italian', 'kinyarwanda', 'latin', 'lingala', 'marshallese', 'portuguese_angola', 'portuguese_brazil', 'portuguese_portugal', 'romanian', 'russian', 'somali', 'spanish_castilian', 'spanish_latin_america', 'yoruba'],
  'end_session.kind_quiz': ['dutch', 'french', 'german', 'italian', 'polish'],
  'mailbox.script_v': ['dutch', 'french', 'french_canadian', 'italian', 'portuguese_brazil', 'romanian', 'spanish_castilian', 'spanish_latin_america'],
  'live_dock.code_label': ['dutch', 'german'],
  'live_dock.is_live': ['dutch'],
  'live_dock.group_guide': ['french', 'french_canadian'],
  'live_dock.ui.team': ['german'],
  'live_dock.ui.token': ['igbo', 'indonesian', 'tagalog'],
  'live_dock.transport_mailbox': ['marshallese']
};

mergeReviewedUI({
  name: 'room', count: 397,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  localizedSpacing: (slug, key, value) => ['chinese_traditional', 'japanese'].includes(slug) &&
    /^end_session\.note_snippet_(?:extend|small_group|vocab)$/.test(key) &&
    value.trim() === value && value.endsWith('：'),
  validate({ slug, entries, translations }) {
    const distinct = (prefix, ...keys) => {
      const values = keys.map(k => translations[prefix + '.' + k]?.normalize('NFC').trim().toLowerCase());
      assert(values.every(Boolean) && new Set(values).size === keys.length, slug + ' ambiguous ' + keys.join(', '));
    };
    distinct('end_session', 'keep_open', 'end_without_saving', 'save_summary_end',
      'save_summary_end_anyway', 'end_without_saving_anyway');
    distinct('live_dock', 'synced_seconds', 'synced_minutes');
    distinct('live_dock', 'send_current_to_group_aria', 'clear_group_resource_aria',
      'clear_student_assignment', 'send_student_resource', 'clear_student_signal');
    distinct('mailbox', 'connect_and_share', 'connect_self_test', 'cancel_pending_share',
      'confirm_forget_mailbox', 'confirm_rotate_token');
    distinct('mailbox', 'close_all_sessions', 'forget_mailbox', 'change_mailbox');
    distinct('mailbox', 'lower_hand', 'raise_hand');
    const prompt = translations['live_dock.quick_check_labels'].split('\n');
    const answers = prompt.map((line, i) => {
      assert(line.startsWith((i + 1) + ' = '), slug + ' poll answer order');
      return line.slice(4).trim().toLowerCase();
    });
    assert(answers.every(Boolean) && new Set(answers).size === 3, slug + ' ambiguous poll options');
    for (const [key, original] of entries) {
      const value = translations[key];
      assert(value !== original || sharedLabels[key]?.includes(slug), slug + ' English copy at ' + key);
      for (const name of original.match(/AlloFlow Class Mailbox|setupMailboxOwner|appsscript\.json|Code\.gs|Ctrl\+A|Cmd\+A|v\{version\}|v28|v29/g) || []) {
        assert(value.includes(name), slug + ' missing ' + name + ' at ' + key);
      }
    }
    assert(translations['mailbox.admin_from_properties'].includes('admin'), slug + ' missing admin property name');
  }
});
