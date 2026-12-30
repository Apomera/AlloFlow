import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const root = path.resolve(__dirname, '..');
const { compact } = require('../dev-tools/test_prep_guided_expansion_core.cjs');

// compact() shortens source rationales for guided-review feedback. Until 2026-12-09 it clipped
// at a word and added a period, so learners read "...answers the exact question without."
describe('guided-review compact() keeps whole sentences', () => {
  it('drops trailing sentences that do not fit instead of cutting one mid-way', () => {
    const first = 'A constant unit rate is total quantity divided by time: 180/3 equals 60 per hour.';
    const tail = ' Then verify that the selected response answers the exact question without adding unsupported assumptions about the quantities, the relationships, or the requested unit or claim in the task.';
    expect(compact(first + tail + tail, 260)).toBe(first);
  });

  it('keeps the whole text when no sentence end fits', () => {
    const long = 'Use the stated quantities, ' + 'relationships, '.repeat(20) + 'and requested unit or claim; then verify that the selected response answers the exact question without adding unsupported assumptions.';
    expect(long.length).toBeGreaterThan(260);
    expect(compact(long, 260)).toBe(long);
  });

  it('does not treat abbreviations or decimals as sentence ends', () => {
    const text = 'Early intervention, e.g. Part C services under the IDEA, follows referral, screening, evaluation, consent, notice, and timeline procedures for each eligible infant or toddler and family. '
      + 'The team does not wait for failure, and 12.5 percent is not a cutoff. ' + 'It documents the decision in writing for the family.';
    // The first two sentences end at 256 chars; "e.g." and "12.5" must not count as sentence ends.
    expect(compact(text, 260)).toBe(text.slice(0, indexOfOrThrow(text, 'cutoff.') + 'cutoff.'.length));
    expect(compact(text, 200)).toBe(text.slice(0, indexOfOrThrow(text, 'family.') + 'family.'.length));
  });

  it('still strips the Correct/Not the best answer lead-in and short text passes through', () => {
    expect(compact('Correct. Short reason.', 260)).toBe('Short reason.');
  });

  it('no shipped guided tail in Praxis Core or 5692 ends on a clipped clause', () => {
    for (const stem of ['praxis_core_5752', 'special_education_early_childhood_5692']) {
      const pack = JSON.parse(fs.readFileSync(path.join(root, 'test_prep', stem + '_pack.json'), 'utf8'));
      const clipped = pack.items.slice(200).flatMap((item) => [...item.choices, ...(item.choiceRationales || []), item.rationale])
        .filter((text) => /\b(?:without adding unsupported|without adding|answers the exact question without|rather than waiting)\.(?=$|\s|["”)])/.test(String(text)));
      expect(clipped, stem).toEqual([]);
    }
  });
});
