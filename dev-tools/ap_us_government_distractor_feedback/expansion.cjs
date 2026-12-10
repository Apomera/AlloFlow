'use strict';
// Feedback for items 261-480, which expand_ap_us_government_foundation.cjs
// appends from the deepening spec files with each distractor's note authored
// inline in choiceRationales. Read from those specs (not copied) so there is
// one source. Each spec carries its own final item id.
const specFiles = [
  '../ap_us_government_deepening_u1.cjs',
  '../ap_us_government_deepening_u2.cjs',
  '../ap_us_government_deepening_u3.cjs',
  '../ap_us_government_deepening_u4.cjs',
  '../ap_us_government_deepening_u5.cjs',
  '../ap_us_government_deepening_wave7_u1_u2.cjs',
  '../ap_us_government_deepening_wave7_u3_u5.cjs',
];

const entries = {};
specFiles.flatMap((file) => require(file)).forEach((spec) => {
  if (entries[spec.id]) throw new Error('Duplicate AP U.S. Government expansion item id ' + spec.id);
  const entry = {};
  spec.choices.forEach((choice, index) => {
    if (index !== spec.answerIndex) entry[choice] = spec.choiceRationales[index];
  });
  entries[spec.id] = entry;
});

module.exports = entries;
