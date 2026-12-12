'use strict';

const assert = require('node:assert/strict');
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const previous = require('./context_previous.json');

mergeReviewedUI({
  name: 'context', count: 189,
  canReplace: (slug, key, old) => previous[slug]?.[key] === old,
  validate({ slug, translations, entries }) {
    const text = name => translations['cmd_context.orientation.' + name];
    const distinct = (...names) => {
      assert(names.every(name => text(name)), slug + ' missing ' + names.join(', '));
      assert.equal(new Set(names.map(text)).size, names.length, slug + ' repeated ' + names.join(', '));
    };
    distinct('map_grab', 'map_packets', 'map_lesson', 'map_choose');
    distinct('confirm', 'prompt', 'audit_close');
    distinct('live_options', 'live_prep', 'live_share');
    distinct('check_progress', 'next_step', 'save', 'submit', 'feedback');
    distinct('teach_class', 'help_child', 'learning', 'educator');
    const bold = value => (value.match(/\*\*[^*]+\*\*/g) || []).length;
    for (const [key, original] of entries) {
      const value = translations[key];
      assert.notEqual(original, value, slug + ' English copy at ' + key);
      assert.equal(bold(value), bold(original), slug + ' emphasis at ' + key);
      assert(!value.replace(/\*\*[^*]+\*\*/g, '').includes('*'), slug + ' unpaired emphasis at ' + key);
      for (const token of original.match(/AlloFlow|AlloStudio|AlloHaven|STEAM|BehaviorLens|QR|PDF/g) || [])
        assert(value.includes(token), slug + ' missing ' + token + ' at ' + key);
    }
  }
});
