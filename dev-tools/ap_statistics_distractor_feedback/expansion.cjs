'use strict';
// Feedback for items 241-460, which expand_ap_statistics_foundation.cjs
// appends from the deepening spec files (Wave 0 units 1-5, then Wave 7 units
// 1-5) with each distractor's note authored inline in choiceRationales. Read
// from those specs (not copied) so there is one source. The order and
// numbering mirror the expander; a mismatch leaves pack choices unmatched,
// which the distractor-feedback test catches.
const { UNIT1_ITEMS } = require('../ap_statistics_deepening_unit1.cjs');
const { UNIT2_ITEMS } = require('../ap_statistics_deepening_unit2.cjs');
const { UNIT3_ITEMS } = require('../ap_statistics_deepening_unit3.cjs');
const { UNIT4_ITEMS } = require('../ap_statistics_deepening_unit4.cjs');
const { UNIT5_ITEMS } = require('../ap_statistics_deepening_unit5.cjs');
const { WAVE7_UNIT1_ITEMS, WAVE7_UNIT2_ITEMS, WAVE7_UNIT3_ITEMS } = require('../ap_statistics_deepening_wave7_u1_u3.cjs');
const { WAVE7_UNIT4_ITEMS, WAVE7_UNIT5_ITEMS } = require('../ap_statistics_deepening_wave7_u4_u5.cjs');

const FIRST_ITEM_NUMBER = 241;
const specs = [
  ...UNIT1_ITEMS, ...UNIT2_ITEMS, ...UNIT3_ITEMS, ...UNIT4_ITEMS, ...UNIT5_ITEMS,
  ...WAVE7_UNIT1_ITEMS, ...WAVE7_UNIT2_ITEMS, ...WAVE7_UNIT3_ITEMS, ...WAVE7_UNIT4_ITEMS, ...WAVE7_UNIT5_ITEMS,
];

const entries = {};
specs.forEach((spec, offset) => {
  const shortId = 'item-' + String(FIRST_ITEM_NUMBER + offset).padStart(3, '0');
  const entry = {};
  spec.choices.forEach((choice, index) => {
    if (index !== spec.answerIndex) entry[choice] = spec.choiceRationales[index];
  });
  entries[shortId] = entry;
});

module.exports = entries;
