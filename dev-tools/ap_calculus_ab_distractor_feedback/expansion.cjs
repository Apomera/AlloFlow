'use strict';
// Feedback for items 161-400, which expand_ap_calculus_ab_foundation.cjs
// appends from the deepening spec files with each distractor's note authored
// inline. Read from those specs (not copied) so there is one source. The spec
// order and numbering mirror the expander; a mismatch leaves pack choices
// unmatched, which the distractor-feedback test catches.
const { round3U1U4, round4U1U4 } = require('../ap_calculus_ab_deepening_u1_u4.cjs');
const { round3U5U8, round4U5U8 } = require('../ap_calculus_ab_deepening_u5_u8.cjs');
const { round5U1U4, round5U5U8 } = require('../ap_calculus_ab_deepening_round5.cjs');

const FIRST_ITEM_NUMBER = 161;
const specs = [...round3U1U4, ...round3U5U8, ...round4U1U4, ...round4U5U8, ...round5U1U4, ...round5U5U8];

const entries = {};
specs.forEach((spec, offset) => {
  const shortId = 'item-' + String(FIRST_ITEM_NUMBER + offset).padStart(3, '0');
  const entry = {};
  spec.distractors.forEach((choice, index) => { entry[choice] = spec.distractorFeedback[index]; });
  entries[shortId] = entry;
});

module.exports = entries;
