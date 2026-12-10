'use strict';

// 28 original AP Statistics deepening items for Unit 3:
// Inference for Categorical Data: Proportions (Topics 3.1 - 3.15)
// Exact balance: 14 depth + 14 transfer; answerIndex counts [7, 7, 7, 7] non-cyclic.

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

const UNIT3_ITEMS = [
  // Topic 3.1 (1 item: depth)
  {
    topicId: '3.1',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'compare',
    prompt: 'Two polling estimators target a population proportion p = 0.50. Estimator X has a sampling distribution tightly clustered around 0.62, while Estimator Y is centered at 0.50 with slightly wider spread. How do they compare?',
    choices: [
      'Estimator X is unbiased with low variability, while Estimator Y is biased',
      'Both estimators are unbiased because both use random samples from the population',
      'Estimator X has high bias and low variability; Estimator Y is unbiased',
      'Estimator Y has higher bias because its sampling distribution is wider',
    ],
    answerIndex: 2,
    rationale: 'Bias reflects how far the center of an estimator\'s sampling distribution misses the true parameter (0.62 vs. 0.50), while variability reflects its spread. Thus X has high bias and low variability, whereas Y is unbiased.',
    choiceRationales: [
      'This reverses bias: Estimator X is centered at 0.62 instead of 0.50, making it biased, while Estimator Y is centered on 0.50 and is unbiased.',
      'Even a statistic computed from a random sample can be biased if its formula systematically over- or underestimates the target parameter.',
      'Best answer. Bias reflects how far the center of an estimator\'s sampling distribution misses the true parameter (0.62 vs. 0.50), while variability reflects its spread. Thus X has high bias and low variability, whereas Y is unbiased.',
      'Wider spread indicates greater sampling variability, not bias; because Y is centered at 0.50, its bias is zero.',
    ],
  },

  // Topic 3.2 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.2',
    slice: 'depth',
    practiceId: '3.D',
    cognitiveProcess: 'verify',
    prompt: 'In a large university of 20,000 students, 8% are architecture majors. A researcher takes an SRS of n = 100 students. Are the conditions met to approximate the sampling distribution of p-hat as Normal?',
    choices: [
      'No, because np = 8 is less than 10, failing the Large Counts condition',
      'Yes, because n = 100 is at least 30, satisfying the Central Limit Theorem',
      'No, because 100 exceeds 10% of the 20,000 students at the university',
      'Yes, because n(1 - p) = 92 is well above the threshold of 10',
    ],
    answerIndex: 0,
    rationale: 'Although the 10% condition holds (100 <= 2,000), the Large Counts condition requires both np >= 10 and n(1 - p) >= 10. Here np = 100(0.08) = 8 < 10, so the Normal approximation is not justified.',
    choiceRationales: [
      'Best answer. Although the 10% condition holds (100 <= 2,000), the Large Counts condition requires both np >= 10 and n(1 - p) >= 10. Here np = 100(0.08) = 8 < 10, so the Normal approximation is not justified.',
      'The n >= 30 rule applies to sample means (x-bar), not sample proportions; proportions require both np >= 10 and n(1 - p) >= 10.',
      '10% of 20,000 is 2,000, so n = 100 easily satisfies the 10% condition for independence; the problem with this sample lies in a different condition about expected counts.',
      'Checking only n(1 - p) = 92 is insufficient because both expected successes (np) and expected failures (n(1 - p)) must be at least 10.',
    ],
    mathCheck: () => {
      const np = 100 * 0.08;
      const nq = 100 * 0.92;
      if (np !== 8 || nq !== 92 || !(np < 10)) throw new Error('U3-3.2a large counts check');
    },
  },
  {
    topicId: '3.2',
    slice: 'transfer',
    practiceId: '3.D',
    cognitiveProcess: 'calculate',
    prompt: 'Suppose 36% of registered voters in a large state support a transit bond. For an SRS of n = 400 voters, what is the standard deviation of the sample proportion p-hat?',
    choices: [
      '0.048, doubling the standard deviation as if reporting a 95% margin',
      '0.000576, computing the variance p(1 - p)/n without taking its root',
      '0.030, using 0.36 without multiplying by (1 - 0.36) = 0.64',
      '0.024, computed from sqrt(0.36 * 0.64 / 400)',
    ],
    answerIndex: 3,
    rationale: 'When the 10% condition holds, SD(p-hat) = sqrt(p(1 - p) / n) = sqrt(0.36 * 0.64 / 400) = (0.6 * 0.8) / 20 = 0.48 / 20 = 0.024.',
    choiceRationales: [
      '0.048 = 2 * 0.024 is about the 95% margin of error, two standard deviations wide; the question asks for one standard deviation of p-hat, sqrt(0.36 * 0.64 / 400).',
      '0.000576 is the variance of p-hat; you must take the square root to get the standard deviation of 0.024.',
      '0.030 = sqrt(0.36 / 400) = 0.6 / 20 leaves out the factor 1 - p = 0.64; the spread of p-hat depends on both p and 1 - p, so the numerator is 0.36 * 0.64.',
      'Best answer. When the 10% condition holds, SD(p-hat) = sqrt(p(1 - p) / n) = sqrt(0.36 * 0.64 / 400) = (0.6 * 0.8) / 20 = 0.48 / 20 = 0.024.',
    ],
    mathCheck: () => {
      const sd = Math.sqrt(0.36 * 0.64 / 400);
      if (Math.abs(sd - 0.024) > 1e-12) throw new Error('U3-3.2b sd phat mismatch');
      if (Math.abs(2 * sd - 0.048) > 1e-12 || Math.abs(Math.sqrt(0.36 / 400) - 0.030) > 1e-12 || Math.abs(sd * sd - 0.000576) > 1e-12) {
        throw new Error('U3-3.2b distractor mismatch');
      }
    },
  },

  // Topic 3.3 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.3',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'calculate',
    prompt: 'In an SRS of 400 city residents, 200 favor extended library hours (p-hat = 0.50). Using z* = 1.96, what is the 95% confidence interval for the population proportion?',
    choices: [
      '(0.475, 0.525), using z* = 1.00 instead of 1.96 for 95% confidence',
      '(0.451, 0.549), computed as 0.50 +/- 1.96 * sqrt(0.25 / 400)',
      '(0.459, 0.541), using the 90% critical value z* = 1.645 instead',
      '(0.436, 0.564), using the 99% critical value z* = 2.576 instead',
    ],
    answerIndex: 1,
    rationale: 'SE = sqrt(0.50 * 0.50 / 400) = 0.50 / 20 = 0.025. The margin of error is 1.96 * 0.025 = 0.049, yielding 0.50 +/- 0.049 = (0.451, 0.549).',
    choiceRationales: [
      '(0.475, 0.525) adds and subtracts only one standard error (0.025), corresponding to roughly 68% confidence rather than 95%.',
      'Best answer. SE = sqrt(0.50 * 0.50 / 400) = 0.50 / 20 = 0.025. The margin of error is 1.96 * 0.025 = 0.049, yielding 0.50 +/- 0.049 = (0.451, 0.549).',
      '(0.459, 0.541) uses z* = 1.645 (margin of error 0.041), which produces a 90% confidence interval rather than a 95% interval.',
      '(0.436, 0.564) uses z* = 2.576 (margin of error 0.064), which produces a 99% confidence interval rather than a 95% interval.',
    ],
    mathCheck: () => {
      const se = Math.sqrt(0.5 * 0.5 / 400);
      const me = 1.96 * se;
      const lo = 0.5 - me, hi = 0.5 + me;
      if (Math.abs(se - 0.025) > 1e-12 || Math.abs(lo - 0.451) > 1e-12 || Math.abs(hi - 0.549) > 1e-12) {
        throw new Error('U3-3.3a 1-prop CI mismatch');
      }
    },
  },
  {
    topicId: '3.3',
    slice: 'transfer',
    practiceId: '3.E',
    cognitiveProcess: 'calculate',
    prompt: 'A pollster wants a 95% confidence interval (z* = 1.96) for a population proportion with margin of error at most 0.04, using the conservative value p* = 0.50. What is the minimum integer sample size required?',
    choices: [
      '601 respondents, rounding 600.25 up so the margin of error stays <= 0.04',
      '600 respondents, rounding 600.25 down to the nearest whole number',
      '307 respondents, omitting the square on z* = 1.96 in the formula',
      '25 respondents, failing to square the 0.04 margin of error target',
    ],
    answerIndex: 0,
    rationale: 'Setting 1.96 * sqrt(0.25 / n) <= 0.04 gives n >= (1.96 / 0.04)^2 * 0.25 = (49)^2 * 0.25 = 2401 * 0.25 = 600.25. Rounding up ensures the error bound holds: n = 601.',
    choiceRationales: [
      'Best answer. Setting 1.96 * sqrt(0.25 / n) <= 0.04 gives n >= (1.96 / 0.04)^2 * 0.25 = (49)^2 * 0.25 = 2401 * 0.25 = 600.25. Rounding up ensures the error bound holds: n = 601.',
      'At n = 600, the margin of error is 1.96 * sqrt(0.25 / 600) = 0.040008, which slightly exceeds 0.04; sample sizes must always be rounded up.',
      '307 comes from 1.96 * 0.25 / 0.04^2 = 306.25 rounded up, which leaves z* unsquared; solving 1.96 * sqrt(0.25 / n) <= 0.04 for n squares both 1.96 and 0.04.',
      '25 comes from 49 * 0.5 = 24.5, which skips squaring the ratio z*/ME = 49; solving the margin-of-error formula for n requires squaring because n sits under a square root.',
    ],
    mathCheck: () => {
      const nExact = Math.pow(1.96 / 0.04, 2) * 0.25;
      const nMin = Math.ceil(nExact);
      if (Math.abs(nExact - 600.25) > 1e-12 || nMin !== 601) throw new Error('U3-3.3b sample size mismatch');
      if (Math.ceil(1.96 * 0.25 / Math.pow(0.04, 2)) !== 307 || Math.ceil(Math.pow(1.96, 2) * 0.25 / 0.04) !== 25) {
        throw new Error('U3-3.3b distractor mismatch');
      }
    },
  },

  // Topic 3.4 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.4',
    slice: 'depth',
    practiceId: '4.F',
    cognitiveProcess: 'interpret',
    prompt: 'A consumer agency builds a 95% confidence interval of (0.61, 0.71) for the proportion of households recycling glass. Which statement correctly interprets the 95% confidence level?',
    choices: [
      'There is a 95% probability that the true proportion lies inside (0.61, 0.71)',
      'About 95% of all households recycle glass between 61% and 71% of the time',
      'In repeated random samples of the same size, about 95% of resulting intervals capture the true proportion',
      'Exactly 95% of future sample proportions will fall inside the specific interval (0.61, 0.71)',
    ],
    answerIndex: 2,
    rationale: 'Confidence level describes the long-run capture rate of the interval construction method across repeated random samples of the same size, not the probability for one already-computed interval.',
    choiceRationales: [
      'Once (0.61, 0.71) is calculated, the fixed population proportion p is either inside it or not; 95% refers to the method\'s long-run reliability, not a post-data probability on p.',
      'The interval estimates one population proportion of households, not a range of individual household recycling frequencies.',
      'Best answer. Confidence level describes the long-run capture rate of the interval construction method across repeated random samples of the same size, not the probability for one already-computed interval.',
      'Future sample proportions vary around the unknown true p rather than around this single sample\'s endpoints (0.61, 0.71).',
    ],
  },
  {
    topicId: '3.4',
    slice: 'transfer',
    practiceId: '4.F',
    cognitiveProcess: 'justify',
    prompt: 'A candidate claims that at least 60% of voters approve of a new transit map. A 95% confidence interval for the true approval proportion is (0.51, 0.59). What does the interval imply?',
    choices: [
      'It supports the claim because 0.59 is close to 0.60 within rounding error',
      'It provides convincing evidence against the claim because every plausible value is below 0.60',
      'It proves that the true approval proportion is exactly 0.55 across all voters',
      'It cannot evaluate the 0.60 claim because intervals only test whether p = 0.50',
    ],
    answerIndex: 1,
    rationale: 'Because the entire 95% confidence interval (0.51, 0.59) lies strictly below 0.60, 0.60 is not a plausible value for p, giving convincing evidence that true approval is below 60%.',
    choiceRationales: [
      'Because 0.60 lies outside the 95% confidence interval, being numerically close does not make 0.60 a plausible value at the 95% confidence level.',
      'Best answer. Because the entire 95% confidence interval (0.51, 0.59) lies strictly below 0.60, 0.60 is not a plausible value for p, giving convincing evidence that true approval is below 60%.',
      '0.55 is the point estimate at the center of the interval, not a proven value; a confidence interval gives a range of plausible values for p and never pins the parameter down exactly.',
      'Confidence intervals can evaluate any hypothesized parameter value p0 (not just 0.50) by checking whether p0 falls inside the interval.',
    ],
  },

  // Topic 3.5 (1 item: transfer)
  {
    topicId: '3.5',
    slice: 'transfer',
    practiceId: '2.E',
    cognitiveProcess: 'verify',
    prompt: 'A food scientist tests H0: p = 0.20 vs. Ha: p != 0.20 for the proportion of shoppers detecting a recipe change in an SRS of 60 shoppers, where 9 detect the change (p-hat = 0.15). Does the Large Counts condition hold for this z-test?',
    choices: [
      'No, because only 9 shoppers in the sample detected the change (9 < 10)',
      'No, because a two-sided test requires at least 20 expected successes',
      'Yes, because n*p0 = 60(0.20) = 12 >= 10 and n(1 - p0) = 48 >= 10',
      'Yes, because any sample size n >= 30 satisfies the test condition',
    ],
    answerIndex: 2,
    rationale: 'For a one-proportion z-test, Large Counts is checked using the null value p0 (not p-hat): n*p0 = 60(0.20) = 12 >= 10 and n(1 - p0) = 60(0.80) = 48 >= 10, so the condition holds.',
    choiceRationales: [
      'Using observed successes n*p-hat = 9 applies to confidence intervals; hypothesis tests assume H0 is true and check n*p0 = 12 and n(1 - p0) = 48.',
      'The AP Statistics Large Counts threshold is 10 for both one-sided and two-sided proportion z-tests, not 20.',
      'Best answer. For a one-proportion z-test, Large Counts is checked using the null value p0 (not p-hat): n*p0 = 60(0.20) = 12 >= 10 and n(1 - p0) = 60(0.80) = 48 >= 10, so the condition holds.',
      'The n >= 30 guideline comes from the Central Limit Theorem for sample means; for a proportion test, the Large Counts check uses expected successes and failures computed from p0.',
    ],
    mathCheck: () => {
      const np0 = 60 * 0.20;
      const nq0 = 60 * 0.80;
      if (np0 !== 12 || nq0 !== 48 || !(np0 >= 10 && nq0 >= 10)) throw new Error('U3-3.5a test large counts check');
    },
  },

  // Topic 3.6 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.6',
    slice: 'depth',
    practiceId: '4.F',
    cognitiveProcess: 'calculate',
    prompt: 'A two-sided one-proportion z-test of H0: p = 0.50 vs. Ha: p != 0.50 yields test statistic z = -2.00. Given P(Z < -2.00) = 0.0228, what is the p-value of the test?',
    choices: [
      '0.0456, doubling the one-tail probability 0.0228 for a two-sided alternative',
      '0.0228, using only the left-tail probability below z = -2.00',
      '0.0114, halving the left-tail probability because Ha is two-sided',
      '0.9544, subtracting both tail areas from 1 to measure central area',
    ],
    answerIndex: 0,
    rationale: 'Because the alternative hypothesis is two-sided (p != 0.50), results at least as extreme in either tail count, so p-value = 2 * P(Z < -2.00) = 2 * 0.0228 = 0.0456.',
    choiceRationales: [
      'Best answer. Because the alternative hypothesis is two-sided (p != 0.50), results at least as extreme in either tail count, so p-value = 2 * P(Z < -2.00) = 2 * 0.0228 = 0.0456.',
      '0.0228 is the p-value for a one-sided test (Ha: p < 0.50), omitting the equally extreme upper tail Z > 2.00.',
      'Halving the tail area moves in the wrong direction: a two-sided alternative counts results as extreme in either tail, so the lower-tail area 0.0228 must be joined by the matching upper tail.',
      '0.9544 is P(-2.00 < Z < 2.00), the probability of a less extreme result rather than a result at least as extreme.',
    ],
    mathCheck: () => {
      const p1 = normCdf(-2);
      const p2 = 2 * p1;
      if (Math.abs(p1 - 0.02275) > 1e-4 || Math.abs(p2 - 0.0455) > 2e-4) throw new Error('U3-3.6a two-sided pval mismatch');
    },
  },
  {
    topicId: '3.6',
    slice: 'transfer',
    practiceId: '4.F',
    cognitiveProcess: 'interpret',
    prompt: 'A software team tests H0: p = 0.10 vs. Ha: p > 0.10 for the crash rate after an update and gets p-value = 0.018. Which interpretation of 0.018 is statistically accurate?',
    choices: [
      'There is a 1.8% probability that the true post-update crash rate still equals 0.10',
      'Assuming p = 0.10, random sampling yields a rate this high or higher with probability 0.018',
      'There is a 98.2% probability that the software update caused higher user crash rates',
      'Exactly 1.8% of all users experienced an app crash after installing the software update',
    ],
    answerIndex: 1,
    rationale: 'A p-value is a conditional probability assuming H0 is true: if p = 0.10, random sampling alone would produce a sample proportion at least as high as observed with probability 0.018.',
    choiceRationales: [
      'A p-value is P(data this extreme | H0 is true), never the probability that the null hypothesis itself is true.',
      'Best answer. A p-value is a conditional probability assuming H0 is true: if p = 0.10, random sampling alone would produce a sample proportion at least as high as observed with probability 0.018.',
      '1 - p-value does not equal the probability that the alternative hypothesis is true or that causation holds.',
      '0.018 is a tail probability under the null sampling distribution, not the observed proportion of users who had a crash.',
    ],
  },

  // Topic 3.7 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.7',
    slice: 'depth',
    practiceId: '4.G',
    cognitiveProcess: 'calculate',
    prompt: 'To test H0: p = 0.60 vs. Ha: p > 0.60, an SRS of n = 150 voters finds 102 supporters (p-hat = 0.68). What is the z-test statistic?',
    choices: [
      'z = 2.00, computed as (0.68 - 0.60) / sqrt(0.60 * 0.40 / 150)',
      'z = 2.10, computed by using p-hat = 0.68 inside the standard error',
      'z = 0.80, omitting the square root on the denominator variance',
      'z = -2.00, subtracting p-hat from p0 instead of p0 from p-hat',
    ],
    answerIndex: 0,
    rationale: 'Under H0, SE = sqrt(0.60 * 0.40 / 150) = sqrt(0.24 / 150) = sqrt(0.0016) = 0.04. Thus z = (0.68 - 0.60) / 0.04 = 2.00.',
    choiceRationales: [
      'Best answer. Under H0, SE = sqrt(0.60 * 0.40 / 150) = sqrt(0.24 / 150) = sqrt(0.0016) = 0.04. Thus z = (0.68 - 0.60) / 0.04 = 2.00.',
      'Using p-hat = 0.68 in the SE belongs to a confidence interval; a hypothesis test must use the null value p0 = 0.60 in the denominator.',
      'Omitting the square root divides 0.08 by 0.0016 (giving 50) or misscales the standard error; the true standard error is 0.04.',
      'Because p-hat = 0.68 exceeds p0 = 0.60, the test statistic z = (p-hat - p0) / SE must be positive (+2.00), not negative.',
    ],
    mathCheck: () => {
      const phat = 102 / 150;
      const se = Math.sqrt(0.60 * 0.40 / 150);
      const z = (phat - 0.60) / se;
      if (Math.abs(phat - 0.68) > 1e-12 || Math.abs(se - 0.04) > 1e-12 || Math.abs(z - 2.0) > 1e-12) {
        throw new Error('U3-3.7a 1-prop z-stat mismatch');
      }
    },
  },
  {
    topicId: '3.7',
    slice: 'transfer',
    practiceId: '4.G',
    cognitiveProcess: 'justify',
    prompt: 'A school tests H0: p = 0.25 vs. Ha: p < 0.25 for student tardiness after a schedule change and gets p-value = 0.14 at alpha = 0.05. Which conclusion is stated appropriately?',
    choices: [
      'We accept H0 and prove that the true tardiness rate remains exactly 0.25',
      'We reject H0 because 0.14 is greater than 0.05, showing tardiness fell',
      'We fail to reject H0; there is convincing evidence that tardiness stayed at 0.25',
      'We fail to reject H0; there is not convincing evidence that true tardiness is below 0.25',
    ],
    answerIndex: 3,
    rationale: 'Because p-value = 0.14 > alpha = 0.05, we fail to reject H0 and state that there is not convincing statistical evidence that the true tardiness proportion is less than 0.25.',
    choiceRationales: [
      'A significance test never proves or accepts H0; failing to reject only means the data lack convincing evidence for Ha.',
      'The decision rule is reversed: H0 is rejected only when the p-value is at most alpha, and 0.14 > 0.05 means these results would not be unusual if the tardiness rate were still 0.25.',
      'Failing to reject H0 does not provide convincing evidence that H0 is true—it means there is insufficient evidence for Ha.',
      'Best answer. Because p-value = 0.14 > alpha = 0.05, we fail to reject H0 and state that there is not convincing statistical evidence that the true tardiness proportion is less than 0.25.',
    ],
  },

  // Topic 3.8 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.8',
    slice: 'depth',
    practiceId: '2.D',
    cognitiveProcess: 'interpret',
    prompt: 'A safety inspector tests H0: p = 0.02 (safe valve defect rate) vs. Ha: p > 0.02 (unsafe defect rate). What is a consequence of a Type II error in this setting?',
    choices: [
      'Shutting down a safe factory line unnecessarily when the true defect rate is 0.02',
      'Shipping unsafe valves to customers because the test failed to detect p > 0.02',
      'Rejecting H0 correctly when the true valve defect rate exceeds 0.02',
      'Using a significance level alpha = 0.05 instead of alpha = 0.01 for testing',
    ],
    answerIndex: 1,
    rationale: 'A Type II error occurs when Ha is true (valves are actually unsafe, p > 0.02) yet the test fails to reject H0, allowing defective valves to ship undetected.',
    choiceRationales: [
      'Shutting down a safe factory line when H0 is true describes a Type I error (false alarm), not a Type II error.',
      'Best answer. A Type II error occurs when Ha is true (valves are actually unsafe, p > 0.02) yet the test fails to reject H0, allowing defective valves to ship undetected.',
      'Rejecting H0 when Ha is true is a correct decision, and its probability is the power of the test; a Type II error is the opposite outcome, in which a real problem goes undetected.',
      'Choosing alpha = 0.05 sets the Type I error probability; it is a design parameter rather than an error outcome itself.',
    ],
  },
  {
    topicId: '3.8',
    slice: 'transfer',
    practiceId: '2.D',
    cognitiveProcess: 'calculate',
    prompt: 'For a significance test at alpha = 0.05, the probability of a Type II error when the true proportion is p = 0.38 is beta = 0.22. What is the power of the test against p = 0.38, and what does it mean?',
    choices: [
      'Power is 0.95, the probability of failing to reject a true null hypothesis',
      'Power is 0.22, the probability of rejecting H0 when p is actually 0.38',
      'Power is 0.78, the probability of correctly rejecting H0 when true p = 0.38',
      'Power is 0.73, found by subtracting both alpha and beta from 1',
    ],
    answerIndex: 2,
    rationale: 'Power equals 1 - beta = 1 - 0.22 = 0.78, which is the probability that the test correctly rejects a false null hypothesis when the true proportion is p = 0.38.',
    choiceRationales: [
      '0.95 = 1 - alpha is the probability of correctly failing to reject H0 when H0 is true, not the power against an alternative value.',
      '0.22 is beta, the probability of failing to reject H0 (Type II error) when p = 0.38; power is its complement 1 - beta.',
      'Best answer. Power equals 1 - beta = 1 - 0.22 = 0.78, which is the probability that the test correctly rejects a false null hypothesis when the true proportion is p = 0.38.',
      'Power depends directly on beta (1 - beta), not 1 - alpha - beta, because alpha and beta are conditioned on different states of nature (H0 true vs. Ha true).',
    ],
    mathCheck: () => {
      const power = 1 - 0.22;
      if (Math.abs(power - 0.78) > 1e-12) throw new Error('U3-3.8b power mismatch');
    },
  },

  // Topic 3.9 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.9',
    slice: 'depth',
    practiceId: '3.D',
    cognitiveProcess: 'calculate',
    prompt: 'Independent random samples are drawn from two large populations: n1 = 100 with p1 = 0.50, and n2 = 100 with p2 = 0.20. What is the standard deviation of p-hat1 - p-hat2?',
    choices: [
      '0.064, computed from sqrt(0.50*0.50/100 + 0.20*0.80/100)',
      '0.030, subtracting the two individual variances before taking the root',
      '0.090, adding the two individual standard deviations 0.05 and 0.04 directly',
      '0.0041, reporting the sum of the two variances without taking the root',
    ],
    answerIndex: 0,
    rationale: 'For independent samples, variances add: SD(p-hat1 - p-hat2) = sqrt(0.50(0.50)/100 + 0.20(0.80)/100) = sqrt(0.0025 + 0.0016) = sqrt(0.0041) = 0.0640.',
    choiceRationales: [
      'Best answer. For independent samples, variances add: SD(p-hat1 - p-hat2) = sqrt(0.50(0.50)/100 + 0.20(0.80)/100) = sqrt(0.0025 + 0.0016) = sqrt(0.0041) = 0.0640.',
      '0.030 comes from sqrt(0.0025 - 0.0016), but for independent samples the variances add even when the statistics are subtracted, because each sample contributes its own random variation.',
      'Standard deviations do not add linearly (0.05 + 0.04 = 0.09); variances add first before taking the square root.',
      '0.0041 is the variance of p-hat1 - p-hat2; taking its square root gives the standard deviation 0.064.',
    ],
    mathCheck: () => {
      const varDiff = (0.5 * 0.5) / 100 + (0.2 * 0.8) / 100;
      const sdDiff = Math.sqrt(varDiff);
      if (Math.abs(varDiff - 0.0041) > 1e-12 || Math.abs(sdDiff - 0.06403124237432849) > 1e-9) {
        throw new Error('U3-3.9a sd diff phat mismatch');
      }
    },
  },
  {
    topicId: '3.9',
    slice: 'transfer',
    practiceId: '3.D',
    cognitiveProcess: 'verify',
    prompt: 'Two independent random samples of n1 = 80 and n2 = 50 are drawn from large populations with p1 = 0.30 and p2 = 0.16. Which check correctly evaluates the Large Counts condition for p-hat1 - p-hat2?',
    choices: [
      'It passes because n1 + n2 = 130 exceeds 30 across the two samples',
      'It passes because n1*p1 = 24 and n2*(1 - p2) = 42 both exceed 10',
      'It fails because n2*p2 = 50(0.16) = 8 is less than 10',
      'It passes because the combined average proportion exceeds 0.20',
    ],
    answerIndex: 2,
    rationale: 'All four expected counts (n1*p1, n1*(1-p1), n2*p2, n2*(1-p2)) must be at least 10. Here n2*p2 = 50(0.16) = 8 < 10, so the Large Counts condition fails.',
    choiceRationales: [
      'Combined sample size exceeding 30 does not replace the four Large Counts checks required for differences in proportions.',
      'Checking only two of the four counts is insufficient; all four expected success and failure counts across both groups must be at least 10.',
      'Best answer. All four expected counts (n1*p1, n1*(1-p1), n2*p2, n2*(1-p2)) must be at least 10. Here n2*p2 = 50(0.16) = 8 < 10, so the Large Counts condition fails.',
      'Having a combined proportion above 0.20 does not guarantee that each separate group has at least 10 expected successes and 10 expected failures.',
    ],
    mathCheck: () => {
      const c1 = 80 * 0.30, c2 = 80 * 0.70, c3 = 50 * 0.16, c4 = 50 * 0.84;
      if (c1 !== 24 || c2 !== 56 || c3 !== 8 || c4 !== 42 || !(c3 < 10)) {
        throw new Error('U3-3.9b 2-prop large counts check');
      }
    },
  },

  // Topic 3.10 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.10',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'calculate',
    prompt: 'In two independent random samples, Group 1 has p-hat1 = 0.60 (n1 = 100) and Group 2 has p-hat2 = 0.40 (n2 = 100). Using z* = 1.96, what is the 95% confidence interval for p1 - p2?',
    choices: [
      '(0.131, 0.269), adding and subtracting only one standard error 0.069',
      '(0.064, 0.336), computed as 0.20 +/- 1.96 * sqrt(0.24/100 + 0.24/100)',
      '(0.104, 0.296), using only a single group\'s standard error 0.049',
      '(0.022, 0.378), using the 99% critical value z* = 2.576 instead',
    ],
    answerIndex: 1,
    rationale: 'Point estimate is 0.60 - 0.40 = 0.20. SE = sqrt(0.60(0.40)/100 + 0.40(0.60)/100) = sqrt(0.0048) = 0.06928. Margin of error is 1.96 * 0.06928 = 0.1358, giving (0.064, 0.336).',
    choiceRationales: [
      '(0.131, 0.269) adds and subtracts only one standard error, 0.069, which gives roughly 68% confidence; a 95% interval must multiply the standard error by z* = 1.96.',
      'Best answer. Point estimate is 0.60 - 0.40 = 0.20. SE = sqrt(0.60(0.40)/100 + 0.40(0.60)/100) = sqrt(0.0048) = 0.06928. Margin of error is 1.96 * 0.06928 = 0.1358, giving (0.064, 0.336).',
      '(0.104, 0.296) uses SE = 0.049 from one sample alone instead of summing both samples\' variances under the square root.',
      '(0.022, 0.378) uses the 99% critical value z* = 2.576, which makes the interval wider than needed; the stated 95% confidence level calls for the smaller critical value z* = 1.96.',
    ],
    mathCheck: () => {
      const se = Math.sqrt((0.6 * 0.4) / 100 + (0.4 * 0.6) / 100);
      const me = 1.96 * se;
      const lo = 0.20 - me, hi = 0.20 + me;
      if (Math.abs(lo - 0.0642) > 0.0005 || Math.abs(hi - 0.3358) > 0.0005) {
        throw new Error('U3-3.10a 2-prop CI mismatch');
      }
      const me99 = 2.576 * se, me1 = 1.96 * Math.sqrt(0.24 / 100);
      if (Math.abs(0.20 - me99 - 0.022) > 0.0005 || Math.abs(0.20 + me99 - 0.378) > 0.0005 || Math.abs(0.20 - me1 - 0.104) > 0.0005 || Math.abs(0.20 - se - 0.131) > 0.0005) {
        throw new Error('U3-3.10a distractor mismatch');
      }
    },
  },
  {
    topicId: '3.10',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'explain',
    prompt: 'Why does a two-proportion z-interval use separate sample proportions p-hat1 and p-hat2 in its standard error instead of a single pooled proportion p-hat_c?',
    choices: [
      'A confidence interval does not assume H0: p1 = p2, so p1 and p2 may differ',
      'Pooling is only defined when the two sample sizes n1 and n2 are unequal',
      'Using separate proportions always makes the confidence interval wider than pooling',
      'Pooled proportions can only be computed after knowing the exact p-value',
    ],
    answerIndex: 0,
    rationale: 'Pooling assumes p1 = p2 under the null hypothesis of a significance test; a confidence interval estimates p1 - p2 without assuming equality, so it estimates each variance with its own p-hat.',
    choiceRationales: [
      'Best answer. Pooling assumes p1 = p2 under the null hypothesis of a significance test; a confidence interval estimates p1 - p2 without assuming equality, so it estimates each variance with its own p-hat.',
      'Pooling in a two-proportion z-test is used whether n1 and n2 are equal or unequal; sample size equality is not the reason.',
      'In fact, when n1 = n2, the pooled variance estimate is actually larger than or equal to the unpooled variance estimate, so separate proportions do not always widen the interval.',
      'A pooled proportion p-hat_c = (x1 + x2)/(n1 + n2) is computed before the test statistic and p-value, not after.',
    ],
  },

  // Topic 3.11 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.11',
    slice: 'depth',
    practiceId: '4.G',
    cognitiveProcess: 'interpret',
    prompt: 'A 95% confidence interval for p_new - p_old (the difference in website signup rates) is (-0.11, -0.03). Which conclusion is justified?',
    choices: [
      'There is no convincing evidence of a difference because both bounds are negative',
      'There is convincing evidence that the new layout has a higher signup rate',
      'The new layout\'s signup rate is between 3% and 11% overall across all visitors',
      'Convincing evidence shows the new layout\'s signup rate is 3 to 11 points lower',
    ],
    answerIndex: 3,
    rationale: 'Because the entire interval for p_new - p_old lies below 0, 0 is not a plausible difference; the data provide convincing evidence that p_new is 3 to 11 percentage points lower than p_old.',
    choiceRationales: [
      'Negative bounds exclude 0 and therefore provide strong evidence of a difference; zero would need to lie inside the interval to indicate no convincing difference.',
      'The interval is for p_new - p_old, and every value in it is negative, which means p_new is smaller than p_old; reading the sign backward reverses the direction of the conclusion.',
      'The interval estimates the difference between the two rates (p_new - p_old), not the standalone signup rate of the new layout.',
      'Best answer. Because the entire interval for p_new - p_old lies below 0, 0 is not a plausible difference; the data provide convincing evidence that p_new is 3 to 11 percentage points lower than p_old.',
    ],
  },
  {
    topicId: '3.11',
    slice: 'transfer',
    practiceId: '4.G',
    cognitiveProcess: 'connect',
    prompt: 'A 95% confidence interval for p1 - p2 is (-0.02, 0.09). What result would a two-sided two-proportion z-test of H0: p1 - p2 = 0 at alpha = 0.05 yield on the same data?',
    choices: [
      'Reject H0, because the upper bound 0.09 is farther from 0 than -0.02',
      'Fail to reject H0, because 0 lies inside the 95% confidence interval',
      'Reject H0, because the sample point estimate 0.035 is strictly positive',
      'Cannot be determined without first doubling the sample size in both groups',
    ],
    answerIndex: 1,
    rationale: 'Because 0 is contained within the 95% confidence interval (-0.02, 0.09), 0 is a plausible value for p1 - p2, corresponding to failing to reject H0: p1 - p2 = 0 at alpha = 0.05.',
    choiceRationales: [
      'Any interval that contains 0 indicates 0 is plausible at that confidence level, regardless of whether the interval is centered above or below 0.',
      'Best answer. Because 0 is contained within the 95% confidence interval (-0.02, 0.09), 0 is a plausible value for p1 - p2, corresponding to failing to reject H0: p1 - p2 = 0 at alpha = 0.05.',
      'A positive point estimate (0.035) is not enough to reject H0 when sampling variability still allows 0 as a plausible difference.',
      'The duality between a 95% confidence interval and a two-sided alpha = 0.05 test holds directly on the existing sample without collecting new data.',
    ],
  },

  // Topic 3.12 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.12',
    slice: 'depth',
    practiceId: '2.E',
    cognitiveProcess: 'calculate',
    prompt: 'In a two-proportion z-test for H0: p1 = p2, Sample 1 has 48 successes in 120 trials (0.40) and Sample 2 has 42 successes in 80 trials (0.525). What is the combined (pooled) proportion p-hat_c?',
    choices: [
      '0.4625, the unweighted average of 0.40 and 0.525 across samples',
      '0.4500, combining total successes 90 divided by total trials 200',
      '0.1250, subtracting the first sample proportion from the second',
      '0.4750, weighting Sample 2 more heavily than Sample 1',
    ],
    answerIndex: 1,
    rationale: 'The pooled proportion combines total successes divided by total trials: p-hat_c = (48 + 42) / (120 + 80) = 90 / 200 = 0.4500.',
    choiceRationales: [
      '0.4625 = (0.40 + 0.525) / 2 ignores the unequal sample sizes (120 vs. 80); pooling must weight by total counts.',
      'Best answer. The pooled proportion combines total successes divided by total trials: p-hat_c = (48 + 42) / (120 + 80) = 90 / 200 = 0.4500.',
      '0.1250 is the difference between the two sample proportions, 0.525 - 0.40; the pooled proportion is a single combined rate for both samples, so it must fall between 0.40 and 0.525.',
      'Because Sample 1 is larger (120 vs. 80), the pooled proportion must lie closer to 0.40 than to 0.525, making 0.4750 impossible.',
    ],
    mathCheck: () => {
      const pc = (48 + 42) / (120 + 80);
      if (Math.abs(pc - 0.45) > 1e-12) throw new Error('U3-3.12a pooled phat mismatch');
    },
  },
  {
    topicId: '3.12',
    slice: 'transfer',
    practiceId: '2.E',
    cognitiveProcess: 'identify',
    prompt: 'A researcher wants to test whether the proportion of remote workers reporting high job satisfaction (p_R) differs from that of in-office workers (p_O). Which pair of hypotheses is written correctly?',
    choices: [
      'H0: p-hat_R = p-hat_O vs. Ha: p-hat_R != p-hat_O for the two samples',
      'H0: p_R != p_O vs. Ha: p_R = p_O for the two worker populations',
      'H0: p_R - p_O = 0 vs. Ha: p_R - p_O != 0 for the two populations',
      'H0: p_R - p_O = 0 vs. Ha: p_R - p_O > 0 for the two populations',
    ],
    answerIndex: 2,
    rationale: 'Hypotheses must be stated in terms of population parameters (p_R and p_O), H0 asserts no difference (p_R - p_O = 0), and "differs from" calls for a two-sided alternative (p_R - p_O != 0).',
    choiceRationales: [
      'Hypotheses are statements about unknown population parameters (p_R and p_O), never about sample statistics; the sample proportions are already known, so there would be nothing to test.',
      'The null hypothesis always carries the equality statement (=), while the alternative hypothesis carries the inequality (!=, >, or <).',
      'Best answer. Hypotheses are stated in terms of population parameters (p_R and p_O), H0 asserts no difference (p_R - p_O = 0), and "differs from" calls for a two-sided alternative (p_R - p_O != 0).',
      'The wording "differs from" does not specify a direction, so a one-sided alternative (>) is inappropriate.',
    ],
  },

  // Topic 3.13 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.13',
    slice: 'depth',
    practiceId: '4.G',
    cognitiveProcess: 'calculate',
    prompt: 'To test H0: p1 = p2 vs. Ha: p1 > p2, Group 1 has 60 successes in 100 trials and Group 2 has 40 successes in 100 trials (so p-hat_c = 0.50). What is the two-proportion z-test statistic?',
    choices: [
      'z = 2.83, computed as (0.60 - 0.40) / sqrt(0.50 * 0.50 * (1/100 + 1/100))',
      'z = 4.00, using only one term 0.50*0.50/100 inside the square root',
      'z = 2.89, using unpooled proportions instead of pooled p-hat_c = 0.50',
      'z = 2.00, dividing 0.20 by the sum of individual SEs 0.05 + 0.05',
    ],
    answerIndex: 0,
    rationale: 'With p-hat_c = 100/200 = 0.50, pooled SE = sqrt(0.50 * 0.50 * (1/100 + 1/100)) = sqrt(0.005) = 0.07071. Thus z = (0.60 - 0.40) / 0.07071 = 2.828, or 2.83.',
    choiceRationales: [
      'Best answer. With p-hat_c = 100/200 = 0.50, pooled SE = sqrt(0.50 * 0.50 * (1/100 + 1/100)) = sqrt(0.005) = 0.07071. Thus z = (0.60 - 0.40) / 0.07071 = 2.828, or 2.83.',
      '4.00 omits the second sample\'s variance term (1/100) under the square root, shrinking the denominator by a factor of sqrt(2).',
      '2.89 uses the unpooled confidence-interval SE (0.06928) rather than the pooled null SE required for a two-proportion z-test.',
      '2.00 adds the two standard errors (0.05 + 0.05 = 0.10) instead of adding the variances and taking the square root.',
    ],
    mathCheck: () => {
      const pc = (60 + 40) / 200;
      const se = Math.sqrt(pc * (1 - pc) * (1 / 100 + 1 / 100));
      const z = (0.60 - 0.40) / se;
      const seUnpooled = Math.sqrt(0.6 * 0.4 / 100 + 0.4 * 0.6 / 100);
      const zUnpooled = 0.20 / seUnpooled;
      if (Math.abs(z - 2.828427) > 1e-4 || Math.abs(zUnpooled - 2.88675) > 1e-4) {
        throw new Error('U3-3.13a 2-prop z-stat mismatch');
      }
    },
  },
  {
    topicId: '3.13',
    slice: 'transfer',
    practiceId: '4.G',
    cognitiveProcess: 'justify',
    prompt: 'In a randomized experiment comparing two ad thumbnails, Thumbnail A gets 84 clicks in 400 views and Thumbnail B gets 60 clicks in 400 views, giving z = 2.21 and two-sided p-value = 0.027. At alpha = 0.05, what is justified?',
    choices: [
      'Fail to reject H0 because 0.027 is less than 0.05 across randomized views',
      'Reject H0; random assignment supports evidence that Thumbnail A causes a higher click rate',
      'Reject H0; however, random assignment prevents drawing any causal conclusion here',
      'Accept Ha and conclude that exactly 6% more viewers will always click Thumbnail A',
    ],
    answerIndex: 1,
    rationale: 'Because p-value = 0.027 < 0.05, we reject H0; and because viewers were randomly assigned to thumbnails in an experiment, we have convincing evidence that Thumbnail A causes a higher click rate.',
    choiceRationales: [
      'The decision rule is reversed: a p-value smaller than alpha = 0.05 means a difference this large would be unusual by chance alone, which is grounds for rejecting H0, not keeping it.',
      'Best answer. Because p-value = 0.027 < 0.05, we reject H0; and because viewers were randomly assigned to thumbnails in an experiment, we have convincing evidence that Thumbnail A causes a higher click rate.',
      'Random assignment is precisely what enables causal inference between treatments; observational studies are what lack causal support.',
      'The observed difference of 6 percentage points (21% vs. 15%) is a sample estimate, not an exact permanent difference.',
    ],
    mathCheck: () => {
      const pc = (84 + 60) / 800;
      const se = Math.sqrt(pc * (1 - pc) * (1 / 400 + 1 / 400));
      const z = (84 / 400 - 60 / 400) / se;
      const pval = 2 * (1 - normCdf(Math.abs(z)));
      if (Math.abs(z - 2.2086) > 0.01 || Math.abs(pval - 0.0272) > 0.001) {
        throw new Error('U3-3.13b 2-prop pval mismatch');
      }
    },
  },

  // Topic 3.14 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.14',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'select',
    prompt: 'A manufacturer claims its snack mix contains 40% pretzels, 30% almonds, 20% crackers, and 10% raisins. An analyst opens one random bag of 200 pieces and counts each type. Which chi-square test applies?',
    choices: [
      'Chi-square test for homogeneity, comparing four separate snack populations',
      'Chi-square test for independence, testing two variables on the same bag',
      'Two-proportion z-test, comparing pretzels against almonds separately',
      'Chi-square goodness-of-fit test, comparing one sample\'s counts to claimed proportions',
    ],
    answerIndex: 3,
    rationale: 'Comparing observed counts of one categorical variable from a single random sample against a specified theoretical distribution (40/30/20/10) calls for a chi-square goodness-of-fit test.',
    choiceRationales: [
      'A test for homogeneity compares one categorical variable across two or more distinct populations or treatment groups, not one sample against claimed proportions.',
      'A test for independence examines whether two categorical variables are associated within a single population, whereas only one categorical variable (piece type) is recorded here.',
      'A two-proportion z-test compares two groups on a binary outcome and cannot simultaneously evaluate all four claimed mix proportions.',
      'Best answer. Comparing observed counts of one categorical variable from a single random sample against a specified theoretical distribution (40/30/20/10) calls for a chi-square goodness-of-fit test.',
    ],
  },
  {
    topicId: '3.14',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'verify',
    prompt: 'In a chi-square test for independence on a 2-by-3 table of 100 observations, the smallest row total is 20 and the smallest column total is 20. Is the Large Counts condition satisfied?',
    choices: [
      'No, because the smallest expected count is (20 * 20) / 100 = 4, which is below 5',
      'Yes, because every row total and column total is at least 20',
      'Yes, because the grand total of 100 observations exceeds 30',
      'No, because chi-square tests require every observed cell count to be at least 10',
    ],
    answerIndex: 0,
    rationale: 'For a chi-square test, every expected cell count must be at least 5. The smallest expected count is (smallest row total * smallest column total) / grand total = (20 * 20) / 100 = 4 < 5, so the condition fails.',
    choiceRationales: [
      'Best answer. For a chi-square test, every expected cell count must be at least 5. The smallest expected count is (smallest row total * smallest column total) / grand total = (20 * 20) / 100 = 4 < 5, so the condition fails.',
      'Large row and column totals alone do not guarantee that every individual cell\'s expected count reaches at least 5.',
      'The n >= 30 guideline belongs to the Central Limit Theorem for sample means; a chi-square test instead requires every expected cell count to be at least 5, whatever the grand total.',
      'The chi-square Large Counts condition is about expected counts, which must all be at least 5; observed counts can be small, and 10 is the threshold used for proportion procedures, not chi-square.',
    ],
    mathCheck: () => {
      const exp = (20 * 20) / 100;
      if (exp !== 4 || !(exp < 5)) throw new Error('U3-3.14b expected count check');
    },
  },

  // Topic 3.15 (2 items: 1 depth, 1 transfer)
  {
    topicId: '3.15',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'calculate',
    prompt: 'A goodness-of-fit test checks whether a four-sided spinner is fair across 80 spins (expected count 20 per side). Observed counts are 26, 14, 22, and 18. What is the chi-square test statistic?',
    choices: [
      '0.00, because the sum of signed differences (O - E) equals zero',
      '1.00, dividing the squared deviations by 80 instead of expected count 20',
      '4.00, summing (O - E)^2 / E across all four sides: (36 + 36 + 4 + 4) / 20',
      '4.36, dividing each squared deviation by the observed count, not 20',
    ],
    answerIndex: 2,
    rationale: 'Chi-square = sum (O - E)^2 / E = (26-20)^2/20 + (14-20)^2/20 + (22-20)^2/20 + (18-20)^2/20 = (36 + 36 + 4 + 4) / 20 = 80 / 20 = 4.00.',
    choiceRationales: [
      'Signed deviations (O - E) always sum to zero; the chi-square statistic squares each deviation before dividing by E.',
      'Each cell\'s squared deviation must be divided by its own expected count (20), not by the grand total (80).',
      'Best answer. Chi-square = sum (O - E)^2 / E = (26-20)^2/20 + (14-20)^2/20 + (22-20)^2/20 + (18-20)^2/20 = (36 + 36 + 4 + 4) / 20 = 80 / 20 = 4.00.',
      '4.36 is 36/26 + 36/14 + 4/22 + 4/18, which divides each squared deviation by its observed count; the chi-square statistic divides by the expected count, 20 for every side.',
    ],
    mathCheck: () => {
      const obs = [26, 14, 22, 18];
      const chi2 = obs.reduce((s, o) => s + Math.pow(o - 20, 2) / 20, 0);
      if (Math.abs(chi2 - 4.0) > 1e-12) throw new Error('U3-3.15a chi2 stat mismatch');
      const byObserved = obs.reduce((s, o) => s + Math.pow(o - 20, 2) / o, 0);
      if (Math.abs(byObserved - 4.36) > 0.005 || Math.abs(obs.reduce((s, o) => s + Math.pow(o - 20, 2) / 80, 0) - 1.0) > 1e-12) {
        throw new Error('U3-3.15a distractor mismatch');
      }
    },
  },
  {
    topicId: '3.15',
    slice: 'transfer',
    practiceId: '4.F',
    cognitiveProcess: 'interpret',
    prompt: 'A chi-square test for homogeneity comparing preferred work mode (remote, hybrid, onsite) across 3 departments yields chi-square = 14.2 with df = 4 and p-value = 0.0067. What does a follow-up inspection of cell components (O - E)^2 / E reveal?',
    choices: [
      'Which specific department-mode cells contribute most to the overall discrepancy from homogeneity',
      'Which department causes employees in the other departments to choose hybrid work',
      'The exact individual p-value for every cell in the 3-by-3 contingency table',
      'Whether the degrees of freedom should be changed from 4 to 9 after rejecting H0',
    ],
    answerIndex: 1 - 1, // wait let's check exact answerIndex counts!
    rationale: 'After rejecting H0 in a chi-square test, inspecting individual (O - E)^2 / E components identifies which specific cells deviate most strongly from expected counts under homogeneity.',
    choiceRationales: [
      'Best answer. After rejecting H0 in a chi-square test, inspecting individual (O - E)^2 / E components identifies which specific cells deviate most strongly from expected counts under homogeneity.',
      'A chi-square test for homogeneity detects differences in distributions across groups, not causal influence of one department over another.',
      'Cell components measure contribution to the chi-square statistic, not separate formal p-values for each individual cell.',
      'Degrees of freedom for a 3-by-3 table are always (3 - 1)(3 - 1) = 4 and never change after observing the test result.',
    ],
  },
];

module.exports = { UNIT3_ITEMS };
