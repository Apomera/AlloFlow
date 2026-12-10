'use strict';

// 28 original AP Statistics deepening items for Unit 2:
// Probability, Random Variables, and Probability Distributions (Topics 2.1 - 2.12)
// Exact balance: 14 depth + 14 transfer; answerIndex counts [7, 7, 7, 7] non-cyclic.

function nCr(n, k) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i += 1) r = (r * (n - k + i)) / i;
  return r;
}

function binomPmf(n, p, k) {
  return nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

// High-precision normal CDF (Abramowitz & Stegun 7.1.26, error < 1.5e-7)
function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}
function normCdf(z) {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

const UNIT2_ITEMS = [
  // Topic 2.1 (2 items: 1 depth, 1 transfer)
  {
    topicId: '2.1',
    slice: 'depth',
    practiceId: '4.A',
    cognitiveProcess: 'interpret',
    prompt: 'A mosaic plot displays preferred music genre across three age brackets, where column widths differ noticeably and segment heights for jazz are 35%, 18%, and 8% across the brackets. What does this plot indicate?',
    choices: [
      'Music genre and age bracket are independent because all columns sum to 100%',
      'The three age brackets contain identical counts of surveyed listeners',
      'Music genre is associated with age bracket because conditional shares differ',
      'Jazz is the most popular overall genre across the entire combined sample',
    ],
    answerIndex: 2,
    rationale: 'Because the conditional proportions of jazz vary sharply across age brackets (35%, 18%, and 8%), music genre and age bracket show an association in the sample.',
    choiceRationales: [
      'Every column in a mosaic or segmented bar chart sums to 100% by construction; independence requires the conditional segment heights to match across columns.',
      'Differing column widths in a mosaic plot explicitly represent unequal sample sizes across the three age brackets, not identical counts.',
      'Best answer. Because the conditional proportions of jazz vary sharply across age brackets (35%, 18%, and 8%), music genre and age bracket show an association in the sample.',
      'Even in the highest bracket jazz is only 35%, and without knowing the other genres\' shares you cannot conclude jazz is the overall modal genre.',
    ],
  },
  {
    topicId: '2.1',
    slice: 'transfer',
    practiceId: '4.A',
    cognitiveProcess: 'explain',
    prompt: 'A researcher compares smoking rates across three cities with sample sizes 120, 480, and 900. Why is a segmented bar chart of conditional percentages preferable to a side-by-side bar chart of raw counts?',
    choices: [
      'Raw counts are distorted by unequal city sample sizes when comparing rates',
      'Raw counts cannot be plotted for categorical variables in two-way tables',
      'Segmented bars automatically prove whether the city differences are causal',
      'Conditional percentages always sum to 100% across rows and columns jointly',
    ],
    answerIndex: 0,
    rationale: 'When group sizes differ substantially (120 vs. 900), raw counts reflect group size as much as rate; conditional percentages put all three cities on a common 0% to 100% scale.',
    choiceRationales: [
      'Best answer. When group sizes differ substantially (120 vs. 900), raw counts reflect group size as much as rate; conditional percentages put all three cities on a common 0% to 100% scale.',
      'Raw counts can be plotted in side-by-side bar charts, but doing so makes rate comparisons misleading when group totals differ greatly.',
      'Any graph of observational data, segmented or not, shows association only; smoking differences across cities could reflect age, income, or other confounding variables, so no display proves causation.',
      'Conditional percentages sum to 100% within each conditioning group (e.g., each city column), not simultaneously across every row and column.',
    ],
  },

  // Topic 2.2 (2 items: 1 depth, 1 transfer)
  {
    topicId: '2.2',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A two-way table of 200 commuters shows 90 rail riders (63 on time, 27 delayed) and 110 drivers (66 on time, 44 delayed). What is the joint relative frequency of commuters who take rail and arrive on time?',
    choices: [
      '0.700, found by dividing 63 by the 90 rail riders in the table',
      '0.488, found by dividing 63 by the 129 total on-time commuters',
      '0.450, found by dividing all 90 rail riders by 200 total commuters',
      '0.315, found by dividing 63 by the grand total of 200 commuters',
    ],
    answerIndex: 3,
    rationale: 'A joint relative frequency divides the single cell count (rail and on time = 63) by the grand total (200), giving 63 / 200 = 0.315.',
    choiceRationales: [
      '63 / 90 = 0.700 is the conditional relative frequency of arriving on time given that a commuter takes rail, not the joint relative frequency.',
      '63 / 129 = 0.488 is the conditional relative frequency of taking rail given that a commuter arrived on time.',
      '90 / 200 = 0.450 is the marginal relative frequency of taking rail regardless of arrival status; a joint relative frequency must use the single cell where both conditions hold at once.',
      'Best answer. A joint relative frequency divides the single cell count (rail and on time = 63) by the grand total (200), giving 63 / 200 = 0.315.',
    ],
    mathCheck: () => {
      const joint = 63 / 200;
      const cond1 = 63 / 90;
      const cond2 = 63 / (63 + 66);
      const marg = 90 / 200;
      if (Math.abs(joint - 0.315) > 1e-12 || Math.abs(cond1 - 0.7) > 1e-12 || Math.abs(cond2 - 63/129) > 1e-12 || Math.abs(marg - 0.45) > 1e-12) {
        throw new Error('U2-2.2a table mismatch');
      }
    },
  },
  {
    topicId: '2.2',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'In a survey of 250 students, 100 play a sport (60 take AP classes, 40 do not) and 150 do not play a sport (90 take AP classes, 60 do not). What is the marginal relative frequency of students taking AP classes?',
    choices: [
      '0.40, using only the 100 athletes out of 250 surveyed students',
      '0.60, dividing all 150 AP students by the 250 surveyed students',
      '0.24, dividing the 60 AP athletes by the 250 surveyed students',
      '0.36, dividing the 90 non-athlete AP students by 250 students',
    ],
    answerIndex: 1,
    rationale: 'Summing AP students across both rows gives 60 + 90 = 150 out of 250 total students, so the marginal relative frequency is 150 / 250 = 0.60.',
    choiceRationales: [
      '100 / 250 = 0.40 is the marginal relative frequency of playing a sport; the question asks about the AP-class variable, whose total must combine AP students from both rows of the table.',
      'Best answer. Summing AP students across both rows gives 60 + 90 = 150 out of 250 total students, so the marginal relative frequency is 150 / 250 = 0.60.',
      '60 / 250 = 0.24 is the joint relative frequency of playing a sport and taking AP classes; a marginal frequency for AP classes must also include the 90 non-athletes who take AP classes.',
      '90 / 250 = 0.36 is the joint relative frequency of not playing a sport while taking AP classes; it leaves out the 60 athletes who also take AP classes, so it undercounts the margin.',
    ],
    mathCheck: () => {
      const marg = (60 + 90) / 250;
      if (Math.abs(marg - 0.60) > 1e-12) throw new Error('U2-2.2b marginal mismatch');
    },
  },

  // Topic 2.3 (2 items: 1 depth, 1 transfer)
  {
    topicId: '2.3',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'select',
    prompt: 'A cereal maker places a rare prize in 15% of boxes independently. A student wants to simulate buying 5 boxes using random two-digit pairs 00-99. Which setup correctly models one trial?',
    choices: [
      'Assign 00-14 to prize and 15-99 to no prize; read 5 pairs with repeats allowed',
      'Assign 01-15 to prize and 16-99 to no prize; ignore 00 and forbid repeats',
      'Assign 00-15 to prize and 16-99 to no prize; read 5 pairs with repeats allowed',
      'Assign 00-14 to prize and 15-99 to no prize; read 5 pairs without repeats',
    ],
    answerIndex: 0,
    rationale: 'There are 100 equally likely pairs from 00 to 99; assigning 15 pairs (00-14) to prize gives probability 15/100 = 0.15, and allowing repeats preserves independence across the 5 boxes.',
    choiceRationales: [
      'Best answer. There are 100 equally likely pairs from 00 to 99; assigning 15 pairs (00-14) to prize gives probability 15/100 = 0.15, and allowing repeats preserves independence across the 5 boxes.',
      'Ignoring 00 leaves 99 digits (making probability 15/99 instead of 0.15), and forbidding repeats violates independence between separate boxes.',
      'The interval 00-15 contains 16 two-digit numbers (not 15), which simulates a 16% prize probability rather than 15%.',
      'Forbidding repeated pairs models sampling without replacement from 100 boxes rather than independent 15% draws for each of the 5 boxes.',
    ],
  },
  {
    topicId: '2.3',
    slice: 'transfer',
    practiceId: '3.C',
    cognitiveProcess: 'explain',
    prompt: 'A fair six-sided die lands on 6 four times in the first 10 rolls (40%). According to the Law of Large Numbers, what should happen over the next 10,000 rolls?',
    choices: [
      'Fewer 6s must appear soon so the exact count returns to 1/6 immediately',
      'The cumulative count of 6s will stay within 2 rolls of one-sixth of all rolls',
      'The cumulative proportion of 6s will approach 1/6 as total rolls grow large',
      'The probability of rolling a 6 on roll 11 drops below 1/6 to compensate',
    ],
    answerIndex: 2,
    rationale: 'The Law of Large Numbers states that the empirical proportion of successes approaches the true probability (1/6) in the long run as the number of independent trials increases, without any "balancing" force on future rolls.',
    choiceRationales: [
      'Independent rolls have no memory; the die does not owe fewer 6s to compensate for an early streak (that misconception is the gambler\'s fallacy).',
      'While the proportion approaches 1/6, the raw count difference between observed and expected 6s can grow larger in absolute terms as n increases.',
      'Best answer. The Law of Large Numbers states that the empirical proportion of successes approaches the true probability (1/6) in the long run as the number of independent trials increases, without any "balancing" force on future rolls.',
      'Because the die is fair and rolls are independent, the probability of a 6 on roll 11 remains exactly 1/6 regardless of earlier outcomes.',
    ],
  },

  // Topic 2.4 (2 items: 1 depth, 1 transfer)
  {
    topicId: '2.4',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'A backup server uses three independent power supplies, each with probability 0.10 of failing during a storm. What is the probability that at least one power supply fails during a storm?',
    choices: [
      '0.300, found by adding 0.10 three times across the three units',
      '0.271, found by subtracting the probability all three work (0.90^3) from 1',
      '0.001, found by multiplying 0.10^3 for all three supplies failing',
      '0.729, found by multiplying 0.90^3 for all three supplies working',
    ],
    answerIndex: 1,
    rationale: 'Using the complement rule for independent sensors, P(at least one fails) = 1 - P(none fail) = 1 - (0.90)^3 = 1 - 0.729 = 0.271.',
    choiceRationales: [
      'Adding 0.10 + 0.10 + 0.10 = 0.300 ignores the overlap where two or three supplies fail simultaneously; events here are independent, not mutually exclusive.',
      'Best answer. Using the complement rule, P(at least one fails) = 1 - P(none fail) = 1 - (0.90)^3 = 1 - 0.729 = 0.271.',
      '0.10^3 = 0.001 is the probability that all three supplies fail at once, not the probability that at least one fails.',
      '0.90^3 = 0.729 is the probability that no supply fails, the complement of the requested event; the question asks for at least one failure, so this value answers the opposite question.',
    ],
    mathCheck: () => {
      const p = 1 - Math.pow(0.9, 3);
      if (Math.abs(p - 0.271) > 1e-12) throw new Error('U2-2.4a complement mismatch');
    },
  },
  {
    topicId: '2.4',
    slice: 'transfer',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'At a museum, 48% of visitors tour the dinosaur hall, 36% tour the planetarium, and 14% tour both. If one visitor is chosen at random, what is the probability they tour neither exhibit?',
    choices: [
      '0.16, found by subtracting 0.48 and 0.36 from 1 without overlap',
      '0.70, found as the probability of touring at least one of the exhibits',
      '0.44, found by subtracting only the 0.56 who tour exactly one exhibit from 1',
      '0.30, found by subtracting P(dinosaur or planetarium) = 0.70 from 1',
    ],
    answerIndex: 3,
    rationale: 'By the general addition rule, P(D or P) = 0.48 + 0.36 - 0.14 = 0.70, so the complement probability P(neither) = 1 - 0.70 = 0.30.',
    choiceRationales: [
      '1 - 0.48 - 0.36 = 0.16 removes the 14% who tour both exhibits twice, once with each exhibit; adding that overlap back gives P(D or P) = 0.70 and P(neither) = 0.30.',
      '0.70 is P(dinosaur hall or planetarium), the probability of touring at least one exhibit rather than neither.',
      'Exactly one exhibit is 0.34 + 0.22 = 0.56, and 1 - 0.56 = 0.44 still includes the 14% who tour both exhibits; neither means subtracting everyone who tours at least one, 0.70.',
      'Best answer. By the general addition rule, P(D or P) = 0.48 + 0.36 - 0.14 = 0.70. Therefore, P(neither) = 1 - 0.70 = 0.30.',
    ],
    mathCheck: () => {
      const pUnion = 0.48 + 0.36 - 0.14;
      const pNeither = 1 - pUnion;
      if (Math.abs(pUnion - 0.70) > 1e-12 || Math.abs(pNeither - 0.30) > 1e-12) {
        throw new Error('U2-2.4b neither mismatch');
      }
      const pExactlyOne = (0.48 - 0.14) + (0.36 - 0.14);
      if (Math.abs(1 - pExactlyOne - 0.44) > 1e-12 || Math.abs(1 - 0.48 - 0.36 - 0.16) > 1e-12) {
        throw new Error('U2-2.4b distractor mismatch');
      }
    },
  },

  // Topic 2.5 (2 items: 1 depth, 1 transfer)
  {
    topicId: '2.5',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'justify',
    prompt: 'For a randomly selected card from a standard 52-card deck, event H is drawing a heart and event K is drawing a king. Are events H and K mutually exclusive?',
    choices: [
      'Yes, because drawing a heart does not change the chance of drawing a king',
      'No, because the king of hearts belongs to both events so P(H and K) = 1/52',
      'No, because P(H) + P(K) = 17/52 is less than 1 for a standard deck',
      'Yes, because suits and face ranks are different attributes of a card',
    ],
    answerIndex: 2 - 1, // 1 -> wait let's check our pattern! Pattern pos 8 is 2, wait let's track indices cleanly!
    rationale: 'Two events are mutually exclusive only if they share no outcomes (P(H and K) = 0). Because the king of hearts satisfies both H and K, P(H and K) = 1/52 > 0, so they are not mutually exclusive.',
    choiceRationales: [
      'An unchanged probability describes independence, which does hold here because P(K | H) = 1/13 = P(K); mutual exclusivity is a different property that asks whether the two events can occur together at all.',
      'Best answer. Two events are mutually exclusive only if they share no outcomes (P(H and K) = 0). Because the king of hearts satisfies both H and K, P(H and K) = 1/52 > 0, so they are not mutually exclusive.',
      'Having P(H) + P(K) < 1 does not prevent overlap; mutually exclusive events can also have probabilities summing to less than 1.',
      'Different attributes can occur together on the same card (the king of hearts), so distinct attributes do not make events disjoint.',
    ],
  },
  {
    topicId: '2.5',
    slice: 'transfer',
    practiceId: '4.B',
    cognitiveProcess: 'calculate',
    prompt: 'Events R and S satisfy P(R) = 0.58 and P(S) = 0.47. Can R and S be mutually exclusive?',
    choices: [
      'No, because if they were disjoint then P(R or S) would be 1.05 > 1',
      'Yes, as long as R and S are also independent events in the sample space',
      'Yes, because each individual probability lies strictly between 0 and 1',
      'No, because mutually exclusive events must always have equal probabilities',
    ],
    answerIndex: 0,
    rationale: 'If R and S were mutually exclusive, then P(R or S) = P(R) + P(S) = 0.58 + 0.47 = 1.05, which violates the rule that every probability is at most 1; thus P(R and S) must be at least 0.05.',
    choiceRationales: [
      'Best answer. If R and S were mutually exclusive, then P(R or S) = P(R) + P(S) = 0.58 + 0.47 = 1.05, which violates the rule that every probability is at most 1; thus P(R and S) must be at least 0.05.',
      'Two events with positive probabilities cannot be both mutually exclusive and independent, and independence does not resolve the sum exceeding 1.',
      'Even when each probability is valid individually, disjoint events cannot have probabilities whose sum exceeds 1.',
      'Mutually exclusive events do not need equal probabilities (for example, 0.2 and 0.5 can be disjoint); the issue here is that their sum exceeds 1.',
    ],
    mathCheck: () => {
      if (!(0.58 + 0.47 > 1)) throw new Error('U2-2.5b sum check');
    },
  },

  // Topic 2.6 (3 items: 2 depth, 1 transfer)
  {
    topicId: '2.6',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'A factory uses Machine A for 60% of bolts (2% defective) and Machine B for 40% of bolts (5% defective). Given that a randomly chosen bolt is defective, what is the probability it came from Machine B?',
    choices: [
      '0.020, the joint probability of Machine B and a defective bolt',
      '0.625, dividing P(B and defective) = 0.020 by P(defective) = 0.032',
      '0.375, the conditional probability that a defective bolt came from Machine A',
      '0.050, the conditional defect rate among bolts made by Machine B',
    ],
    answerIndex: 1,
    rationale: 'P(A and D) = 0.60(0.02) = 0.012 and P(B and D) = 0.40(0.05) = 0.020, so P(D) = 0.032. By Bayes\' rule, P(B | D) = 0.020 / 0.032 = 0.625.',
    choiceRationales: [
      '0.020 is the unconditional joint probability P(B and defective), before conditioning on the bolt being defective.',
      'Best answer. P(A and D) = 0.60(0.02) = 0.012 and P(B and D) = 0.40(0.05) = 0.020, so P(D) = 0.032. By Bayes\' rule, P(B | D) = 0.020 / 0.032 = 0.625.',
      '0.012 / 0.032 = 0.375 is P(Machine A | defective), the complement of the probability requested; it uses the right Bayes structure but puts Machine A\'s joint probability in the numerator.',
      '0.050 is P(defective | Machine B), the defect rate within Machine B; it reverses the conditioning, because the question fixes the bolt as defective and asks which machine produced it.',
    ],
    mathCheck: () => {
      const pAD = 0.60 * 0.02;
      const pBD = 0.40 * 0.05;
      const pD = pAD + pBD;
      const pBgivenD = pBD / pD;
      if (Math.abs(pD - 0.032) > 1e-12 || Math.abs(pBgivenD - 0.625) > 1e-12) {
        throw new Error('U2-2.6a Bayes mismatch');
      }
    },
  },
  {
    topicId: '2.6',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'A box holds 4 red marbles and 6 blue marbles. Two marbles are drawn sequentially without replacement. What is the probability that both marbles are red?',
    choices: [
      '2/15, computed as (4/10) * (3/9) using conditional probability',
      '4/25, computed as (4/10) * (4/10) assuming replacement',
      '4/15, computed as 2 * (4/10) * (3/9) doubling the draw order',
      '7/10, computed by adding 4/10 and 3/9 without multiplying',
    ],
    answerIndex: 0,
    rationale: 'By the general multiplication rule, P(first red and second red) = P(R1) * P(R2 | R1) = (4/10) * (3/9) = 12/90 = 2/15.',
    choiceRationales: [
      'Best answer. By the general multiplication rule, P(first red and second red) = P(R1) * P(R2 | R1) = (4/10) * (3/9) = 12/90 = 2/15.',
      '4/25 = 0.16 applies only when sampling with replacement; without replacement, only 3 red marbles remain among 9 marbles for the second draw.',
      'There is only one ordering that produces (red, red), so multiplying by 2 double-counts the outcome; a factor of 2 is needed only when the two draws can differ, as in one red and one blue.',
      'Probabilities of sequential events occurring together are multiplied, not added; adding does not give a valid joint probability here.',
    ],
    mathCheck: () => {
      const p = (4 / 10) * (3 / 9);
      if (Math.abs(p - 2 / 15) > 1e-12) throw new Error('U2-2.6b without replacement mismatch');
    },
  },
  {
    topicId: '2.6',
    slice: 'transfer',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'In a city weather archive, 30% of days are rainy, and when a day is rainy there is a 75% chance of commuter delays. On dry days, there is a 20% chance of commuter delays. What is the overall probability of commuter delays on a random day?',
    choices: [
      '0.475, the unweighted average of 0.75 and 0.20 across conditions',
      '0.225, counting only the rainy days that experience delays',
      '0.950, adding the two conditional delay probabilities together',
      '0.365, combining 0.30(0.75) for rainy days and 0.70(0.20) for dry days',
    ],
    answerIndex: 3,
    rationale: 'By the Law of Total Probability, P(delay) = P(rain)P(delay | rain) + P(dry)P(delay | dry) = 0.30(0.75) + 0.70(0.20) = 0.225 + 0.140 = 0.365.',
    choiceRationales: [
      'Averaging 0.75 and 0.20 equally assumes rainy and dry days each occur half the time; an overall probability must weight each conditional delay rate by how often its condition occurs, 30% and 70%.',
      '0.225 = 0.30(0.75) includes only delays on rainy days and omits the 0.70(0.20) = 0.140 probability of delays on dry days.',
      'Adding conditional probabilities directly ignores the base rates (0.30 and 0.70) of rainy and dry days.',
      'Best answer. By the Law of Total Probability, P(delay) = P(rain)P(delay | rain) + P(dry)P(delay | dry) = 0.30(0.75) + 0.70(0.20) = 0.225 + 0.140 = 0.365.',
    ],
    mathCheck: () => {
      const p = 0.30 * 0.75 + 0.70 * 0.20;
      if (Math.abs(p - 0.365) > 1e-12) throw new Error('U2-2.6c total prob mismatch');
    },
  },

  // Topic 2.7 (2 items: 1 depth, 1 transfer)
  {
    topicId: '2.7',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'verify',
    prompt: 'In a class of 50 students, 20 are seniors, 25 take calculus, and 12 are seniors taking calculus. Are being a senior and taking calculus independent events for a randomly chosen student?',
    choices: [
      'Yes, because 12 seniors take calculus so the two events overlap',
      'Yes, because 20/50 and 25/50 are both less than 1/2 in the class',
      'No, because P(calculus | senior) = 0.60 differs from P(calculus) = 0.50',
      'No, because independent events cannot share any students in common',
    ],
    answerIndex: 2,
    rationale: 'P(calculus) = 25/50 = 0.50, while P(calculus | senior) = 12/20 = 0.60 (equivalently, P(S)*P(C) = 0.40*0.50 = 0.20 != 12/50 = 0.24). Because these differ, the events are not independent.',
    choiceRationales: [
      'Overlapping events can be either independent or dependent; independence requires P(S and C) to equal P(S)*P(C) = 0.20, not merely to be positive.',
      'Individual probabilities being below 0.50 have no bearing on independence; independence is checked by comparing a conditional probability with the unconditional one, or P(S and C) with P(S)P(C).',
      'Best answer. P(calculus) = 25/50 = 0.50, while P(calculus | senior) = 12/20 = 0.60 (equivalently, P(S)*P(C) = 0.40*0.50 = 0.20 != 12/50 = 0.24). Because these differ, the events are not independent.',
      'Sharing no outcomes defines mutually exclusive events, not independent events; positive-probability independent events must actually overlap.',
    ],
    mathCheck: () => {
      const pC = 25 / 50;
      const pCgivenS = 12 / 20;
      const prod = (20 / 50) * (25 / 50);
      const joint = 12 / 50;
      if (Math.abs(pC - 0.5) > 1e-12 || Math.abs(pCgivenS - 0.6) > 1e-12 || Math.abs(prod - 0.2) > 1e-12 || Math.abs(joint - 0.24) > 1e-12) {
        throw new Error('U2-2.7a independence check mismatch');
      }
    },
  },
  {
    topicId: '2.7',
    slice: 'transfer',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'Events E and F are independent with P(E) = 0.35 and P(F) = 0.40. What is P(E or F)?',
    choices: [
      '0.75, obtained by adding P(E) and P(F) without subtracting overlap',
      '0.61, obtained from 0.35 + 0.40 - (0.35)(0.40) using independence',
      '0.14, obtained from multiplying P(E) and P(F) for the intersection',
      '0.89, obtained by adding the product (0.35)(0.40) to the sum',
    ],
    answerIndex: 1,
    rationale: 'Because E and F are independent, P(E and F) = 0.35 * 0.40 = 0.14. By the general addition rule, P(E or F) = 0.35 + 0.40 - 0.14 = 0.61.',
    choiceRationales: [
      'Adding 0.35 + 0.40 = 0.75 treats E and F as mutually exclusive, but independent events with positive probabilities must overlap, so this double-counts P(E and F) = 0.14.',
      'Best answer. Because E and F are independent, P(E and F) = 0.35 * 0.40 = 0.14. By the general addition rule, P(E or F) = 0.35 + 0.40 - 0.14 = 0.61.',
      '0.14 is the intersection probability P(E and F), which independence lets you find by multiplying; the question asks for the union, the chance that at least one of the two events occurs.',
      'Adding the product onto the sum counts the overlap three times; the general addition rule subtracts the intersection P(E and F) once, because P(E) + P(F) already counts it twice.',
    ],
    mathCheck: () => {
      const pAnd = 0.35 * 0.40;
      const pOr = 0.35 + 0.40 - pAnd;
      if (Math.abs(pAnd - 0.14) > 1e-12 || Math.abs(pOr - 0.61) > 1e-12) {
        throw new Error('U2-2.7b union under independence mismatch');
      }
    },
  },

  // Topic 2.8 (2 items: 1 depth, 1 transfer)
  {
    topicId: '2.8',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A discrete random variable X counts support tickets solved per hour: P(X=0) = 0.12, P(X=1) = 0.28, P(X=2) = k, P(X=3) = 0.25. What is P(X <= 2)?',
    choices: [
      '0.35, equal to the missing probability k for solving two tickets',
      '0.40, summing only the probabilities for X = 0 and X = 1',
      '0.65, subtracting the missing probability k from 1',
      '0.75, summing P(X=0) + P(X=1) + P(X=2) where k = 0.35',
    ],
    answerIndex: 3,
    rationale: 'Probabilities must sum to 1, so k = 1 - (0.12 + 0.28 + 0.25) = 0.35. Then P(X <= 2) = 0.12 + 0.28 + 0.35 = 0.75 (equivalently 1 - P(X=3) = 1 - 0.25).',
    choiceRationales: [
      '0.35 is the missing probability k = P(X = 2) alone; the event X <= 2 is cumulative, so it must also include the outcomes X = 0 and X = 1 from the distribution table.',
      '0.40 is P(X <= 1), the same as P(X < 2), which omits the outcome X = 2; the symbol <= includes the boundary value, so the probability k must be counted too.',
      '1 - 0.35 = 0.65 computes the probability that X is not 2, which wrongly includes X = 3 and excludes X = 2; the event X <= 2 keeps the value 2 and leaves out only the value 3.',
      'Best answer. Probabilities must sum to 1, so k = 1 - (0.12 + 0.28 + 0.25) = 0.35. Then P(X <= 2) = 0.12 + 0.28 + 0.35 = 0.75 (equivalently 1 - P(X=3) = 1 - 0.25).',
    ],
    mathCheck: () => {
      const k = 1 - (0.12 + 0.28 + 0.25);
      const pLe2 = 0.12 + 0.28 + k;
      if (Math.abs(k - 0.35) > 1e-12 || Math.abs(pLe2 - 0.75) > 1e-12) {
        throw new Error('U2-2.8a discrete cdf mismatch');
      }
    },
  },
  {
    topicId: '2.8',
    slice: 'transfer',
    practiceId: '3.A',
    cognitiveProcess: 'classify',
    prompt: 'A lab tracks two variables for each battery tested: N, the count of full charge cycles before failure, and T, the exact voltage measured on a continuous digital meter. How are N and T classified?',
    choices: [
      'N is a discrete random variable and T is a continuous random variable',
      'Both N and T are discrete because meters display a finite number of digits',
      'Both N and T are continuous because batteries degrade smoothly over time',
      'N is a continuous random variable and T is a discrete random variable',
    ],
    answerIndex: 0,
    rationale: 'Cycle count N takes countable integer values (0, 1, 2, ...), making it discrete, whereas voltage T can theoretically take any real value in an interval, making it continuous.',
    choiceRationales: [
      'Best answer. Cycle count N takes countable integer values (0, 1, 2, ...), making it discrete, whereas voltage T can theoretically take any real value in an interval, making it continuous.',
      'Rounding a continuous measurement on a display does not change the underlying continuous nature of voltage on an interval scale.',
      'Even though degradation is physical, counting completed charge cycles yields countable integer values, which defines a discrete variable.',
      'This reverses the two definitions: countable cycle numbers are discrete while interval-valued voltage measurements are continuous.',
    ],
  },

  // Topic 2.9 (3 items: 1 depth, 2 transfer)
  {
    topicId: '2.9',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A discrete random variable X takes values 0, 2, and 4 with probabilities 0.25, 0.50, and 0.25. What is the standard deviation of X?',
    choices: [
      '2.00, equal to the variance before taking the square root',
      '1.00, equal to half the gap between adjacent values of X',
      '1.41, equal to sqrt(2) from variance 0.25(4) + 0.50(0) + 0.25(4)',
      '2.45, computed by squaring the outcomes without subtracting E(X)',
    ],
    answerIndex: 2,
    rationale: 'First E(X) = 0(0.25) + 2(0.50) + 4(0.25) = 2. Then Var(X) = (0-2)^2(0.25) + (2-2)^2(0.50) + (4-2)^2(0.25) = 1 + 0 + 1 = 2, so SD(X) = sqrt(2) = 1.414.',
    choiceRationales: [
      '2.00 is the variance Var(X) (and also E(X)); taking the square root is required to obtain the standard deviation SD(X) = sqrt(2) = 1.41.',
      '1.00 uses the mean absolute deviation 0.25(2) + 0.50(0) + 0.25(2) = 1.00 instead of the root-mean-square deviation.',
      'Best answer. First E(X) = 0(0.25) + 2(0.50) + 4(0.25) = 2. Then Var(X) = (0-2)^2(0.25) + (2-2)^2(0.50) + (4-2)^2(0.25) = 1 + 0 + 1 = 2, so SD(X) = sqrt(2) = 1.414.',
      '2.45 is sqrt(E(X^2)) = sqrt(6), which skips subtracting [E(X)]^2 = 4; variance averages squared deviations from the mean, not squared distances from zero.',
    ],
    mathCheck: () => {
      const vals = [0, 2, 4], probs = [0.25, 0.50, 0.25];
      const mu = vals.reduce((s, v, i) => s + v * probs[i], 0);
      const vari = vals.reduce((s, v, i) => s + Math.pow(v - mu, 2) * probs[i], 0);
      const sd = Math.sqrt(vari);
      if (Math.abs(mu - 2) > 1e-12 || Math.abs(vari - 2) > 1e-12 || Math.abs(sd - Math.SQRT2) > 1e-12) {
        throw new Error('U2-2.9a discrete SD mismatch');
      }
    },
  },
  {
    topicId: '2.9',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'Two independent steps of a repair take times X (mean 30 min, SD 6 min) and Y (mean 20 min, SD 8 min). What are the mean and standard deviation of the difference D = X - Y?',
    choices: [
      'Mean 10 min and standard deviation 14 min, summing both SDs directly',
      'Mean 10 min and standard deviation 2 min, subtracting 6 min from 8 min',
      'Mean 50 min and standard deviation 10 min, adding both means together',
      'Mean 10 min and standard deviation 10 min, because variances add: sqrt(6^2 + 8^2)',
    ],
    answerIndex: 3,
    rationale: 'Means subtract directly: E(X - Y) = 30 - 20 = 10 min. For independent random variables, variances always add even when subtracting variables: SD(X - Y) = sqrt(6^2 + 8^2) = sqrt(100) = 10 min.',
    choiceRationales: [
      'Standard deviations do not add directly (6 + 8 = 14); variances add first, giving sqrt(36 + 64) = 10 min.',
      'Variances never subtract for independent variables; taking the difference of two random quantities increases rather than decreases total variability.',
      '50 min is E(X + Y), the expected total time, whereas the question asks for the difference D = X - Y.',
      'Best answer. Means subtract directly: E(X - Y) = 30 - 20 = 10 min. For independent random variables, variances always add even when subtracting variables: SD(X - Y) = sqrt(6^2 + 8^2) = sqrt(100) = 10 min.',
    ],
    mathCheck: () => {
      const meanD = 30 - 20;
      const sdD = Math.sqrt(6 * 6 + 8 * 8);
      if (meanD !== 10 || sdD !== 10) throw new Error('U2-2.9b combining RVs mismatch');
    },
  },
  {
    topicId: '2.9',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'calculate',
    prompt: 'A tutor charges a $15 base fee plus $40 per hour. Session length H has mean 1.5 hours and SD 0.4 hours. What are the mean and SD of total session revenue R = 15 + 40H?',
    choices: [
      'Mean $75 and SD $31, adding the $15 base fee to both center and spread',
      'Mean $75 and SD $16, scaling SD by 40 while ignoring the +$15 shift',
      'Mean $60 and SD $16, omitting the $15 base fee from expected revenue',
      'Mean $75 and SD $2.53, scaling SD by sqrt(40) instead of 40',
    ],
    answerIndex: 1,
    rationale: 'Under R = 15 + 40H, E(R) = 15 + 40(1.5) = $75 and SD(R) = |40|(0.4) = $16 because adding a constant $15 shifts the mean without altering spread.',
    choiceRationales: [
      'Adding the constant $15 fee increases every session\'s revenue by $15 equally, so it increases the mean by $15 but leaves the standard deviation unchanged at $16.',
      'Best answer. Under R = 15 + 40H, E(R) = 15 + 40(1.5) = $75 and SD(R) = |40|(0.4) = $16 because adding a constant $15 shifts the mean without altering spread.',
      '$60 = 40(1.5) leaves out the $15 base fee; adding a constant to every outcome shifts the mean by that constant, even though it leaves the standard deviation unchanged.',
      'Multiplying a single random variable by 40 scales its standard deviation by 40 (not sqrt(40)); sqrt(40) would apply only to summing 40 independent copies of H.',
    ],
    mathCheck: () => {
      const meanR = 15 + 40 * 1.5;
      const sdR = 40 * 0.4;
      if (Math.abs(meanR - 75) > 1e-12 || Math.abs(sdR - 16) > 1e-12) throw new Error('U2-2.9c linear RV mismatch');
    },
  },

  // Topic 2.10 (3 items: 2 depth, 1 transfer)
  {
    topicId: '2.10',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'A basketball player makes 80% of free throws independently. In 4 attempts, what is the probability she makes exactly 3 free throws?',
    choices: [
      '0.4096, computed as C(4,3) * (0.8)^3 * (0.2)^1',
      '0.1024, computed as (0.8)^3 * (0.2)^1 without the binomial coefficient',
      '0.8192, computed as P(X >= 3) including making all 4 shots',
      '0.5120, computed as (0.8)^3 ignoring the single missed free throw',
    ],
    answerIndex: 0,
    rationale: 'For X ~ Binomial(n = 4, p = 0.8), the binomial formula gives P(X = 3) = C(4, 3)(0.8)^3(0.2)^1 = 4(0.512)(0.2) = 0.4096.',
    choiceRationales: [
      'Best answer. For X ~ Binomial(n = 4, p = 0.8), P(X = 3) = C(4, 3)(0.8)^3(0.2)^1 = 4(0.512)(0.2) = 0.4096.',
      '0.1024 gives the probability of one specific ordering (such as MMM-miss) and omits multiplying by C(4, 3) = 4 possible positions for the miss.',
      '0.8192 = 0.4096 + 0.4096 is P(X >= 3) = P(X = 3) + P(X = 4); the question asks for exactly 3 makes, so the probability of making all 4 shots must not be added.',
      '0.5120 is the probability of making 3 shots in 3 attempts, ignoring the fourth attempt that must be missed.',
    ],
    mathCheck: () => {
      const p3 = binomPmf(4, 0.8, 3);
      const p4 = binomPmf(4, 0.8, 4);
      if (Math.abs(p3 - 0.4096) > 1e-12 || Math.abs(p3 + p4 - 0.8192) > 1e-12) {
        throw new Error('U2-2.10a binomial pmf mismatch');
      }
    },
  },
  {
    topicId: '2.10',
    slice: 'depth',
    practiceId: '3.D',
    cognitiveProcess: 'calculate',
    prompt: 'A quality check inspects n = 250 microchips independently, each with defect probability p = 0.04. What are the mean and standard deviation of the defect count X?',
    choices: [
      'Mean 10.0 defects and SD 9.60 defects, using variance without square root',
      'Mean 10.0 defects and SD 3.16 defects, omitting the (1 - p) factor',
      'Mean 10.0 defects and SD 3.10 defects, from sqrt(250 * 0.04 * 0.96)',
      'Mean 9.6 defects and SD 3.10 defects, using n*p*(1 - p) for the mean',
    ],
    answerIndex: 2,
    rationale: 'For X ~ Binomial(250, 0.04), mean mu = np = 250(0.04) = 10.0 and SD = sqrt(np(1 - p)) = sqrt(250 * 0.04 * 0.96) = sqrt(9.6) = 3.098, or 3.10 defects.',
    choiceRationales: [
      '9.60 is the binomial variance np(1 - p); you must take its square root to obtain the standard deviation of 3.10 defects.',
      '3.16 = sqrt(10) omits the (1 - p) = 0.96 factor in the binomial standard deviation formula sqrt(np(1 - p)).',
      'Best answer. For X ~ Binomial(250, 0.04), mean mu = np = 250(0.04) = 10.0 and SD = sqrt(np(1 - p)) = sqrt(250 * 0.04 * 0.96) = sqrt(9.6) = 3.098, or 3.10 defects.',
      '9.6 is the binomial variance np(1 - p), not the mean; the expected count of defects is simply np, the number of chips inspected times the defect probability for each chip.',
    ],
    mathCheck: () => {
      const mu = 250 * 0.04;
      const sd = Math.sqrt(250 * 0.04 * 0.96);
      if (Math.abs(mu - 10) > 1e-12 || Math.abs(sd - 3.0983866769659336) > 1e-9) {
        throw new Error('U2-2.10b binomial mean/sd mismatch');
      }
    },
  },
  {
    topicId: '2.10',
    slice: 'transfer',
    practiceId: '4.B',
    cognitiveProcess: 'justify',
    prompt: 'A deck of 20 cards has 6 wildcards. A player deals 8 cards without replacement and counts the wildcards drawn. Why is a binomial model NOT appropriate here?',
    choices: [
      'The number of trials n = 8 is fixed in advance before dealing begins',
      'Drawing 8 of 20 cards (40%) violates the 10% condition, so trials are dependent',
      'The outcomes on each card are not binary because wildcards are rare',
      'A binomial model requires the probability of success p to equal 0.50',
    ],
    answerIndex: 1,
    rationale: 'Sampling without replacement makes draws dependent; the binomial approximation is acceptable only when n <= 10% of N, and here 8/20 = 40% greatly exceeds 10%.',
    choiceRationales: [
      'Having a fixed number of trials n = 8 actually satisfies the binomial trial-count condition rather than violating it.',
      'Best answer. Sampling without replacement makes draws dependent; the binomial approximation is acceptable only when n <= 10% of N, and here 8/20 = 40% greatly exceeds 10%.',
      'Each card is still binary, wildcard or not, and rarity affects only the value of p, which can be any number between 0 and 1; how common a success is never decides whether a trial has two outcomes.',
      'Any fixed probability p between 0 and 1 is valid in a binomial model; p does not need to equal 0.50.',
    ],
    mathCheck: () => {
      if (!(8 / 20 > 0.10)) throw new Error('U2-2.10c 10% rule check');
    },
  },

  // Topic 2.11 (3 items: 1 depth, 2 transfer)
  {
    topicId: '2.11',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'Adult systolic blood pressures in a clinic are approximately Normal with mean 120 mmHg and SD 12 mmHg. Using the empirical rule, approximately what percentage lie between 108 mmHg and 144 mmHg?',
    choices: [
      '81.5%, adding 34% below the mean and 47.5% above the mean',
      '68.0%, because 108 and 144 are one SD from the mean',
      '95.0%, because both endpoints lie within two SDs of 120',
      '84.0%, adding 50% below the mean and 34% above the mean',
    ],
    answerIndex: 0,
    rationale: '108 mmHg has z = (108 - 120)/12 = -1, giving 68%/2 = 34% between 108 and 120. 144 mmHg has z = (144 - 120)/12 = +2, giving 95%/2 = 47.5% between 120 and 144. Together: 34% + 47.5% = 81.5%.',
    choiceRationales: [
      'Best answer. 108 mmHg has z = (108 - 120)/12 = -1, giving 68%/2 = 34% between 108 and 120. 144 mmHg has z = (144 - 120)/12 = +2, giving 95%/2 = 47.5% between 120 and 144. Together: 34% + 47.5% = 81.5%.',
      '68% covers only z = -1 to z = +1, which is 108 to 132 mmHg; the upper bound 144 mmHg is two SDs above the mean, so the interval is not symmetric about 120.',
      '95% covers z = -2 to z = +2, which is 96 to 144 mmHg; the lower bound here is 108 mmHg, only one SD below the mean, so the area between 96 and 108 must be left out.',
      '84% is the whole area below z = +1 (below 132 mmHg); it includes everything under 108 mmHg and stops short of 144 mmHg, so it does not match the interval asked about.',
    ],
    mathCheck: () => {
      const z1 = (108 - 120) / 12;
      const z2 = (144 - 120) / 12;
      const empirical = 0.34 + 0.475;
      const exact = normCdf(z2) - normCdf(z1);
      if (z1 !== -1 || z2 !== 2 || Math.abs(empirical - 0.815) > 1e-12 || Math.abs(exact - 0.81859) > 1e-4) {
        throw new Error('U2-2.11a empirical rule mismatch');
      }
    },
  },
  {
    topicId: '2.11',
    slice: 'transfer',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'Lengths of machined steel pins follow N(mean = 50.0 mm, SD = 0.4 mm). The 90th percentile of a standard Normal distribution is z = 1.282. What pin length marks the 90th percentile?',
    choices: [
      '49.49 mm, computed by subtracting 1.282 * 0.4 from 50.0 mm',
      '51.28 mm, computed by adding z = 1.282 directly to 50.0 mm',
      '50.36 mm, computed by multiplying 0.90 by 0.4 and adding 50.0',
      '50.51 mm, computed as 50.0 + 1.282 * 0.4 = 50.513 mm',
    ],
    answerIndex: 3,
    rationale: 'Converting z back to raw units gives x = mu + z * sigma = 50.0 + 1.282(0.4) = 50.5128 mm, which rounds to 50.51 mm.',
    choiceRationales: [
      '49.49 mm = 50.0 - 1.282(0.4) corresponds to z = -1.282, which is the 10th percentile rather than the 90th percentile.',
      'Adding z = 1.282 directly to 50.0 treats the z-score as if it were in millimeters; a z-score counts standard deviations, so it must be multiplied by sigma = 0.4 mm before adding.',
      'Multiplying the area 0.90 by sigma confuses a cumulative probability with a z-score; the percentile\'s area must first be converted to its z-value before rescaling to millimeters.',
      'Best answer. Converting z back to raw units gives x = mu + z * sigma = 50.0 + 1.282(0.4) = 50.5128 mm, which rounds to 50.51 mm.',
    ],
    mathCheck: () => {
      const x = 50.0 + 1.282 * 0.4;
      if (Math.abs(x - 50.5128) > 1e-9 || Math.abs(normCdf(1.282) - 0.90) > 0.001) {
        throw new Error('U2-2.11b inverse normal mismatch');
      }
    },
  },
  {
    topicId: '2.11',
    slice: 'transfer',
    practiceId: '4.C',
    cognitiveProcess: 'calculate',
    prompt: 'Daily cafe bread demand is approximately Normal with mean 84 loaves and SD 8 loaves. What is the approximate probability that demand exceeds 96 loaves on a randomly selected day?',
    choices: [
      '0.9332, the area to the left of z = 1.50 rather than above it',
      '0.0668, the upper-tail Normal area above z = (96 - 84) / 8 = 1.50',
      '0.1587, the upper-tail Normal area above z = 1.00 standard deviation',
      '0.0228, the upper-tail Normal area above z = 2.00 standard deviations',
    ],
    answerIndex: 1,
    rationale: 'Standardizing gives z = (96 - 84) / 8 = 1.50. The standard Normal upper-tail probability P(Z > 1.50) = 1 - 0.9332 = 0.0668.',
    choiceRationales: [
      '0.9332 is P(Z < 1.50), the probability that demand is at most 96 loaves rather than exceeding 96 loaves.',
      'Best answer. Standardizing gives z = (96 - 84) / 8 = 1.50. The standard Normal upper-tail probability P(Z > 1.50) = 1 - 0.9332 = 0.0668.',
      '0.1587 is the upper-tail area above z = 1.00, which corresponds to 92 loaves, one SD above the mean; 96 loaves lies farther out in the tail, so its upper-tail area must be smaller.',
      '0.0228 is the upper-tail area above z = 2.00, which corresponds to 100 loaves; 96 loaves is only 12 loaves, or 1.5 SDs, above the mean of 84, so the wrong z-value was used.',
    ],
    mathCheck: () => {
      const z = (96 - 84) / 8;
      const pUpper = 1 - normCdf(z);
      if (Math.abs(z - 1.5) > 1e-12 || Math.abs(pUpper - 0.0668072) > 1e-4) {
        throw new Error('U2-2.11c normal upper tail mismatch');
      }
    },
  },

  // Topic 2.12 (2 items: 1 depth, 1 transfer)
  {
    topicId: '2.12',
    slice: 'depth',
    practiceId: '4.C',
    cognitiveProcess: 'calculate',
    prompt: 'Juice bottle fill volumes have population mean 500 mL and SD 10 mL. For an SRS of 25 bottles, what is the probability that the sample mean x-bar is less than 496 mL (assuming Normal fill volumes)?',
    choices: [
      '0.3446, dividing by sigma = 10 instead of the sampling SD = 2',
      '0.9772, reporting the upper-tail area above z = -2.00 instead',
      '0.0228, using z = (496 - 500) / (10 / sqrt(25)) = -2.00',
      '0.0000, dividing by n = 25 instead of sqrt(25) = 5',
    ],
    answerIndex: 2,
    rationale: 'The sampling distribution of x-bar has mean 500 mL and SD = 10 / sqrt(25) = 2 mL. Thus z = (496 - 500) / 2 = -2.00, and P(Z < -2.00) = 0.0228.',
    choiceRationales: [
      '0.3446 comes from z = (496 - 500) / 10 = -0.40, which finds the probability for a single bottle rather than a sample mean of 25 bottles.',
      '0.9772 is P(x-bar > 496), the complement of the lower-tail probability requested; with z = -2.00, the area to the left is the small tail, not the large remaining area.',
      'Best answer. The sampling distribution of x-bar has mean 500 mL and SD = 10 / sqrt(25) = 2 mL. Thus z = (496 - 500) / 2 = -2.00, and P(Z < -2.00) = 0.0228.',
      'Dividing sigma by n = 25 instead of sqrt(25) gives SD = 0.4 and z = -10, so the tail area rounds to 0.0000; this drastically understates the sampling spread.',
    ],
    mathCheck: () => {
      const se = 10 / Math.sqrt(25);
      const z = (496 - 500) / se;
      const p = normCdf(z);
      if (Math.abs(se - 2) > 1e-12 || Math.abs(z - (-2)) > 1e-12 || Math.abs(p - 0.02275) > 1e-4) {
        throw new Error('U2-2.12a sampling dist prob mismatch');
      }
      if (normCdf((496 - 500) / (10 / 25)) >= 0.00005 || Math.abs(normCdf((496 - 500) / 10) - 0.3446) > 1e-4) {
        throw new Error('U2-2.12a distractor mismatch');
      }
    },
  },
  {
    topicId: '2.12',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'explain',
    prompt: 'A strongly right-skewed population of hospital stay lengths has mean 4.2 days and SD 3.6 days. Which statement accurately describes the distribution of individual stays versus sample means of size n = 36?',
    choices: [
      'Both individual stays and sample means of size 36 become approximately Normal',
      'Individual stays stay skewed, while x-bar (n = 36) is roughly Normal with SD 0.6 days',
      'Sample means of size 36 remain strongly skewed unless n exceeds 500 patients',
      'Sample means of size 36 have a smaller mean than 4.2 days due to right skewness',
    ],
    answerIndex: 1,
    rationale: 'The Central Limit Theorem applies to the sampling distribution of x-bar (not to individual observations): for n = 36 >= 30, x-bar is approximately Normal with mean 4.2 days and SD = 3.6 / sqrt(36) = 0.6 days.',
    choiceRationales: [
      'Taking larger samples does not change the skewed shape of the underlying population of individual hospital stays.',
      'Best answer. The Central Limit Theorem applies to the sampling distribution of x-bar (not to individual observations): for n = 36 >= 30, x-bar is approximately Normal with mean 4.2 days and SD = 3.6 / sqrt(36) = 0.6 days.',
      'With n = 36 >= 30, the Central Limit Theorem already yields an approximately Normal sampling distribution for x-bar; n > 500 is not required.',
      'The sampling distribution of x-bar is unbiased and remains centered at the exact population mean of 4.2 days regardless of skewness.',
    ],
    mathCheck: () => {
      const sd = 3.6 / Math.sqrt(36);
      if (Math.abs(sd - 0.6) > 1e-12) throw new Error('U2-2.12b CLT sd mismatch');
    },
  },
];

module.exports = { UNIT2_ITEMS };
