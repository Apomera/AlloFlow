'use strict';

// Wave 7 additive deepening for AP Statistics Units 4 and 5 (+32 original items: 16 per unit, 8 depth + 8 transfer each)
// Every numeric item includes a programmatic mathCheck() verified in Node during build AND QA.

function assertClose(actual, expected, tol = 1e-3, label = '') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`Math check failed${label ? ' (' + label + ')' : ''}: expected ${expected}, got ${actual}`);
  }
}

function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
  return sign * y;
}

function normCdf(z) {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

const WAVE7_UNIT4_ITEMS = [
  // 4.1 depth (mathCheck #30)
  {
    topicId: '4.1',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'Compute parameters and probability for a sample mean sampling distribution',
    prompt: 'Machined bolts have lengths normally distributed with mean 50.0 mm and standard deviation 0.60 mm. For an SRS of n = 36 bolts, what is the probability that the sample mean length falls below 49.85 mm?',
    choices: [
      'Approximately 0.0668, using SE = 0.10 mm and z = -1.50.',
      'Approximately 0.4013, using SD = 0.60 mm and z = -0.25.',
      'Approximately 0.9332, using SE = 0.10 mm and z = +1.50.',
      'Approximately 0.0013, using SE = 0.05 mm and z = -3.00.',
    ],
    answerIndex: 0,
    rationale: 'Because individual bolt lengths are normal, x-bar is exactly normal with mean 50.0 mm and standard deviation sigma / sqrt(n) = 0.60 / sqrt(36) = 0.10 mm. Standardizing 49.85 gives z = (49.85 - 50.0) / 0.10 = -1.50, with lower-tail area 0.0668.',
    choiceRationales: [
      'Best answer. SE = 0.60 / 6 = 0.10 mm yields z = -1.50, and the lower normal tail P(Z < -1.50) equals 0.0668.',
      '0.4013 uses the SD of individual bolts, 0.60 mm, which describes one bolt; the mean of 36 bolts varies much less, so its standard deviation is 0.60 divided by sqrt(36).',
      '0.9332 flips the sign of z: 49.85 mm is below the mean, so its z-score is negative, and 0.9332 is the chance the sample mean lands above 49.85 mm rather than below it.',
      'Dividing 0.60 by 12 instead of sqrt(36) = 6 halves the true standard error and doubles the magnitude of z.',
    ],
    mathCheck: () => {
      const se = 0.60 / Math.sqrt(36);
      const z = (49.85 - 50.0) / se;
      assertClose(se, 0.10, 1e-9, 'u4-4.1 se');
      assertClose(z, -1.50, 1e-9, 'u4-4.1 z');
      assertClose(normCdf(z), 0.066807, 1e-4, 'u4-4.1 prob');
    },
  },
  // 4.2 depth (mathCheck #31)
  {
    topicId: '4.2',
    slice: 'depth',
    practiceId: '4.C',
    cognitiveProcess: 'Construct a one-sample t-interval for a population mean',
    prompt: 'An SRS of n = 25 coffee pods has mean caffeine content 94.0 mg and sample standard deviation 8.0 mg, with no strong skew or outliers. Using t* = 2.064 (df = 24), what is the 95 percent confidence interval for the population mean?',
    choices: [
      '94.0 plus or minus 3.30 mg, or (90.70, 97.30) mg.',
      '94.0 plus or minus 3.14 mg, using z* = 1.96 instead.',
      '94.0 plus or minus 1.60 mg, omitting the t* multiplier.',
      '94.0 plus or minus 16.51 mg, omitting sqrt(25) in SE.',
    ],
    answerIndex: 0,
    rationale: 'With sample SD s = 8.0 and n = 25, the standard error is SE = 8.0 / sqrt(25) = 1.60 mg. Multiplying by t* = 2.064 (df = 24) yields margin of error ME = 2.064(1.60) = 3.3024 mg, giving (90.70, 97.30) mg.',
    choiceRationales: [
      'Best answer. SE = 8.0/5 = 1.60 mg and ME = 2.064 * 1.60 = 3.30 mg, producing (90.70, 97.30) mg.',
      'Using z* = 1.96 ignores the extra uncertainty from estimating unknown sigma with sample standard deviation s.',
      '1.60 mg is one standard error, not a margin of error; a 95 percent interval must reach about two standard errors from the estimate, so the SE is multiplied by t* = 2.064.',
      '16.51 = 2.064 x 8.0 uses the SD of individual pods as if it were the standard error; the uncertainty in a sample mean is s divided by sqrt(25), which is much smaller.',
    ],
    mathCheck: () => {
      const se = 8.0 / Math.sqrt(25);
      const me = 2.064 * se;
      assertClose(se, 1.60, 1e-9, 'u4-4.2 se');
      assertClose(me, 3.3024, 1e-4, 'u4-4.2 me');
    },
  },
  // 4.2 transfer
  {
    topicId: '4.2',
    slice: 'transfer',
    practiceId: '1.D',
    cognitiveProcess: 'Evaluate normality conditions for a small-sample t-interval',
    prompt: 'A lab measures mercury concentrations in n = 14 randomly sampled lake fish to build a one-sample t-interval for mean concentration. A dotplot of the 14 values shows two extreme high outliers and strong right skew. What should the analyst conclude?',
    choices: [
      'The Normal/Large Sample condition fails; t-interval is unreliable.',
      'The t-interval is valid because the sample was randomly selected.',
      'Switching to a z-interval fixes the skew and extreme outliers.',
      'The Central Limit Theorem guarantees normality whenever n >= 10.',
    ],
    answerIndex: 0,
    rationale: 'For small samples (n < 15), t-procedures require sample data without strong skewness or outliers because the t-distribution assumes an approximately normal underlying population. Two extreme outliers and strong skew at n = 14 violate this condition.',
    choiceRationales: [
      'Best answer. At n = 14 < 15, strong skew and extreme outliers violate the normality condition needed for t-inference.',
      'Random sampling addresses bias and independence but does not satisfy the shape condition for small-sample t-intervals.',
      'A z-interval requires known population sigma and equally relies on normality for small samples; it does not fix outliers.',
      'The Central Limit Theorem guideline for sample means requires n >= 30, not n >= 10, when the population is strongly skewed.',
    ],
  },
  // 4.3 depth
  {
    topicId: '4.3',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'Interpret confidence level versus confidence interval accurately',
    prompt: 'A 95 percent t-interval for the mean waiting time at an urgent-care clinic is (21.4, 28.6) minutes. Which statement correctly interprets the 95 percent confidence level?',
    choices: [
      'About 95 percent of repeated random samples yield intervals capturing mu.',
      'About 95 percent of individual patients wait between 21.4 and 28.6 min.',
      'There is a 95 percent chance the next sample mean falls in (21.4, 28.6).',
      'There is a 95 percent probability that mu changes into this interval.',
    ],
    answerIndex: 0,
    rationale: 'Confidence level describes the long-run reliability of the interval construction procedure: if we repeatedly drew random samples of the same size and built 95 percent t-intervals, approximately 95 percent of those intervals would capture the fixed population mean mu.',
    choiceRationales: [
      'Best answer. The 95 percent level describes the long-run proportion of repeated sample intervals that capture the true mean mu.',
      'The interval estimates the population mean waiting time, not the range containing 95 percent of individual patient wait times.',
      'Confidence intervals estimate the fixed population mean mu rather than predicting where a future sample mean will land.',
      'The population mean mu is a fixed constant—not a random variable that moves in or out of a computed interval.',
    ],
  },
  // 4.3 transfer (mathCheck #32)
  {
    topicId: '4.3',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'Analyze how quadrupling sample size changes margin of error in t-intervals',
    prompt: 'An initial 95 percent t-interval from n = 16 observations has margin of error 6.4 seconds. If a follow-up study keeps the same confidence level and similar sample SD but increases sample size to n = 64, approximately what happens to the margin of error?',
    choices: [
      'It drops to slightly less than 3.2 seconds (roughly halved).',
      'It drops to exactly 1.6 seconds (one-quarter of the original).',
      'It drops to 4.8 seconds (reduced by one-quarter overall).',
      'It stays near 6.4 seconds because sample SD did not change.',
    ],
    answerIndex: 0,
    rationale: 'Quadrupling n from 16 to 64 doubles sqrt(n) from 4 to 8, cutting SE = s / sqrt(n) in half. In addition, df increases from 15 to 63, which slightly lowers t* (from 2.131 to 1.998), so the margin of error drops slightly below half of 6.4, to about 3.0 seconds.',
    choiceRationales: [
      'Best answer. Quadrupling n halves SE and larger df slightly lowers t*, bringing ME just below 3.2 seconds.',
      'Margin of error scales inversely with sqrt(n), not inversely with n, so quadrupling n does not cut ME to one-quarter.',
      'Reducing ME by only 25 percent understates the 1 / sqrt(4) = 0.50 factor from quadrupling sample size.',
      'Even with unchanged sample SD, increasing n reduces SE = s / sqrt(n) and substantially narrows the interval.',
    ],
    mathCheck: () => {
      const ratio = (1.998 / 2.131) * (Math.sqrt(16) / Math.sqrt(64));
      assertClose(6.4 * ratio, 3.00, 0.05, 'u4-4.3 new ME');
    },
  },
  // 4.4 depth
  {
    topicId: '4.4',
    slice: 'depth',
    practiceId: '1.E',
    cognitiveProcess: 'Distinguish paired-data design from two independent samples',
    prompt: 'A running coach tests two shoe insoles by having each of 18 athletes run a timed mile in Insole A on Monday and in Insole B on Thursday (order randomized per athlete). Which test procedure is appropriate?',
    choices: [
      'One-sample t-test for mean difference mu_diff with df = 17.',
      'Two-sample t-test for mu_A - mu_B treating 36 runs independently.',
      'Two-proportion z-test comparing faster-run percentages.',
      'Chi-square test of independence on the 18 paired mile times.',
    ],
    answerIndex: 0,
    rationale: 'Because each athlete provides both measurements, the two sets of times are paired rather than independent. Analyzing the 18 within-athlete differences (Insole A minus Insole B) calls for a matched-pairs (one-sample) t-test with df = 18 - 1 = 17.',
    choiceRationales: [
      'Best answer. Within-subject repeated measures form paired data analyzed by a one-sample t-test on differences with df = 17.',
      'A two-sample t-test assumes two independent groups, but each athlete ran in both insoles; treating the 36 runs as independent ignores that runner-to-runner differences cancel within each pair.',
      'Mile times are quantitative, so reducing them to which run was faster throws away how much faster; a proportion test fits yes/no outcomes, not measured times.',
      'Mile times are quantitative measurements, while chi-square tests analyze counts in categories; turning times into a table would discard the paired differences the design was built to produce.',
    ],
  },
  // 4.5 transfer (mathCheck #33)
  {
    topicId: '4.5',
    slice: 'transfer',
    practiceId: '3.E',
    cognitiveProcess: 'Compute test statistic and df for a matched-pairs t-test',
    prompt: 'In a matched-pairs study of n = 16 participants measuring resting heart rate before minus after an 8-week walking program, the mean difference is d-bar = 4.5 bpm with SD of differences s_d = 6.0 bpm. For H0: mu_diff = 0 vs. Ha: mu_diff > 0, what are t and df?',
    choices: [
      't = 3.00 with df = 15, yielding a p-value under 0.005.',
      't = 0.75 with df = 15, omitting sqrt(16) in the denominator.',
      't = 3.00 with df = 30, doubling the paired degrees of freedom.',
      't = 12.00 with df = 16, dividing by n instead of sqrt(n).',
    ],
    answerIndex: 0,
    rationale: 'For matched pairs, SE = s_d / sqrt(n) = 6.0 / sqrt(16) = 1.50 bpm, so t = (4.5 - 0) / 1.50 = 3.00 on df = n - 1 = 15. Since P(t_15 >= 3.00) = 0.0045 < 0.005, there is strong evidence of a heart-rate reduction.',
    choiceRationales: [
      'Best answer. SE = 6.0/4 = 1.50 gives t = 4.5/1.50 = 3.00 with df = 16 - 1 = 15 (p = 0.0045 < 0.005).',
      '0.75 = 4.5 / 6.0 divides by the SD of individual differences; the test statistic needs the standard error of d-bar, s_d / sqrt(16), which measures how much a mean of 16 differences varies.',
      'df = 30 treats the before and after readings as two independent samples; a matched-pairs test works on one list of 16 differences, so its degrees of freedom come from that single list.',
      '12.00 divides s_d by 16 rather than sqrt(16) and also uses df = n; both errors overstate the evidence, since the SE of a mean shrinks with sqrt(n) and df for one sample is n - 1.',
    ],
    mathCheck: () => {
      const se = 6.0 / Math.sqrt(16);
      const t = 4.5 / se;
      assertClose(se, 1.5, 1e-9, 'u4-4.5 se');
      assertClose(t, 3.0, 1e-9, 'u4-4.5 t');
    },
  },
  // 4.5 transfer (mathCheck #34)
  {
    topicId: '4.5',
    slice: 'transfer',
    practiceId: '4.E',
    cognitiveProcess: 'Connect a one-sample t-test p-value to a two-sided confidence interval',
    prompt: 'A two-sided one-sample t-test of H0: mu = 120 vs. Ha: mu != 120 yields p-value = 0.032. Based solely on this result, which statement MUST hold for the corresponding 95 percent and 99 percent confidence intervals for mu?',
    choices: [
      'The 95 percent CI excludes 120, while the 99 percent CI includes 120.',
      'Both the 95 percent and 99 percent confidence intervals exclude 120.',
      'The 95 percent CI includes 120, while the 99 percent CI excludes 120.',
      'Both the 95 percent and 99 percent confidence intervals include 120.',
    ],
    answerIndex: 0,
    rationale: 'A two-sided test rejects H0: mu = 120 at significance level alpha if and only if the (1 - alpha) confidence interval excludes 120. Because 0.01 < 0.032 < 0.05, H0 is rejected at alpha = 0.05 (95% CI excludes 120) but not at alpha = 0.01 (99% CI includes 120).',
    choiceRationales: [
      'Best answer. Since 0.01 < p = 0.032 < 0.05, 120 lies outside the 95 percent CI but inside the wider 99 percent CI.',
      'A 99 percent interval excludes 120 only if the two-sided p-value is below 0.01; here p = 0.032 is above 0.01, so the wider 99 percent interval must still contain 120.',
      'A 99 percent CI is always wider than a 95 percent CI from the same data, so it can never exclude a value the 95 percent CI keeps.',
      'Because p = 0.032 < 0.05 rejects H0 at the 5 percent level, 120 cannot lie inside the 95 percent CI.',
    ],
    mathCheck: () => {
      if (!(0.01 < 0.032 && 0.032 < 0.05)) throw new Error('Expected 0.01 < 0.032 < 0.05');
    },
  },
  // 4.6 depth (mathCheck #35)
  {
    topicId: '4.6',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'Compute the standard error of x-bar1 - x-bar2 for independent samples',
    prompt: 'Independent random samples of n1 = 36 sedans (s1 = 6.0 mpg) and n2 = 25 hybrids (s2 = 5.0 mpg) are tested. What is the standard error of the difference between sample means, SE(x-bar1 - x-bar2)?',
    choices: [
      'Approximately 1.414 mpg, found as sqrt(36/36 + 25/25).',
      'Approximately 2.000 mpg, found by adding 1.0 + 1.0 mpg.',
      'Approximately 0.000 mpg, found by subtracting the SEs.',
      'Approximately 7.810 mpg, omitting both sample sizes n1 and n2.',
    ],
    answerIndex: 0,
    rationale: 'For independent samples, SE(x-bar1 - x-bar2) = sqrt(s1^2 / n1 + s2^2 / n2) = sqrt(6^2 / 36 + 5^2 / 25) = sqrt(1 + 1) = sqrt(2) = 1.4142 mpg.',
    choiceRationales: [
      'Best answer. SE = sqrt(36/36 + 25/25) = sqrt(1 + 1) = sqrt(2) = 1.414 mpg.',
      'Adding the individual standard errors (1.0 + 1.0 = 2.0) fails to combine them in quadrature via variances.',
      'Variances add rather than subtract when finding the spread of a difference between independent sample means.',
      '7.810 = sqrt(36 + 25) adds the sample variances without dividing each by its sample size; the standard error of a mean shrinks as n grows, so each variance is divided by its own n first.',
    ],
    mathCheck: () => {
      const se = Math.sqrt((6 * 6) / 36 + (5 * 5) / 25);
      assertClose(se, Math.SQRT2, 1e-6, 'u4-4.6 se diff');
    },
  },
  // 4.7 depth (mathCheck #36)
  {
    topicId: '4.7',
    slice: 'depth',
    practiceId: '4.C',
    cognitiveProcess: 'Construct a two-sample t-interval for a difference between means',
    prompt: 'Two independent groups test coding tutorial methods: Group 1 (n1 = 30, x-bar1 = 84.0, s1 = 6.0) and Group 2 (n2 = 30, x-bar2 = 79.0, s2 = 8.0). Using Welch df = 53.7 and t* = 2.005, what is the 95 percent CI for mu1 - mu2?',
    choices: [
      '5.0 plus or minus 3.66 points, or (1.34, 8.66) points.',
      '5.0 plus or minus 1.83 points, omitting the t* multiplier.',
      '5.0 plus or minus 5.14 points, adding individual SEs first.',
      '5.0 plus or minus 20.05 points, omitting division by 30.',
    ],
    answerIndex: 0,
    rationale: 'Compute SE = sqrt(36/30 + 64/30) = sqrt(100/30) = sqrt(3.3333) = 1.8257. Multiplying by t* = 2.005 yields ME = 2.005(1.8257) = 3.6606, so the 95 percent confidence interval is 5.0 +/- 3.66, or (1.34, 8.66) points.',
    choiceRationales: [
      'Best answer. SE = sqrt(100/30) = 1.826 and ME = 2.005 * 1.826 = 3.66, giving (1.34, 8.66) points.',
      '1.83 points is one standard error, not a margin of error; a 95 percent interval multiplies the SE by the critical value t* = 2.005, roughly doubling its width.',
      '5.14 adds the two individual standard errors (1.095 + 1.461) before multiplying by t*, inflating the width.',
      '20.05 = 2.005 x 10 uses sqrt(36 + 64), the spread of individual scores, without dividing each variance by n = 30; the SE of a difference in means is far smaller than that.',
    ],
    mathCheck: () => {
      const se = Math.sqrt(36 / 30 + 64 / 30);
      const me = 2.005 * se;
      assertClose(se, 1.82574, 1e-4, 'u4-4.7 se');
      assertClose(me, 3.6606, 1e-3, 'u4-4.7 me');
    },
  },
  // 4.7 transfer
  {
    topicId: '4.7',
    slice: 'transfer',
    practiceId: '1.D',
    cognitiveProcess: 'Compare Welch degrees of freedom with conservative degrees of freedom',
    prompt: 'When constructing a two-sample t-interval with n1 = 18 and n2 = 25, why do statisticians prefer the unpooled Welch t-procedure over assuming equal population variances (pooling)?',
    choices: [
      'Welch remains valid even when population variances sigma1^2 and sigma2^2 differ.',
      'Welch always produces a narrower interval with higher df than pooling.',
      'Welch removes the requirement that the two samples be independent.',
      'Welch guarantees the sampling distribution is exactly standard normal.',
    ],
    answerIndex: 0,
    rationale: 'Pooling sample variances assumes sigma1 = sigma2, which is rarely verifiable and can severely distort Type I error rates when sample sizes and variances differ. The unpooled Welch t-procedure stays robust without requiring equal population variances.',
    choiceRationales: [
      'Best answer. Unpooled Welch t-procedures avoid the risky equal-variance assumption while remaining accurate across unequal spreads.',
      'Welch degrees of freedom are at most n1 + n2 - 2 (the pooled df), so Welch is not automatically narrower than pooling.',
      'Independence between the two samples is still required for any two-sample t-procedure; Welch\'s adjustment concerns how the standard error and df are computed, not whether the samples may be linked.',
      'Welch\'s procedure uses a t-distribution with an estimated, often fractional, df, and even that is an approximation; no two-sample t-procedure makes the statistic exactly standard normal.',
    ],
  },
  // 4.8 depth
  {
    topicId: '4.8',
    slice: 'depth',
    practiceId: '4.D',
    cognitiveProcess: 'Evaluate a claim about two population means from a confidence interval',
    prompt: 'A 95 percent confidence interval for mu_BrandA - mu_BrandB (difference in mean tire tread life in thousands of miles) is (2.1, 6.9). A consumer report claims Brand A lasts on average at least 5,000 miles longer than Brand B. Does the interval support this claim?',
    choices: [
      'No; differences as small as 2.1 thousand miles remain plausible.',
      'Yes; because 0 is excluded, every positive claim is confirmed.',
      'Yes; because 5.0 lies inside (2.1, 6.9), at least 5,000 is proven.',
      'No; because the interval midpoint 4.5 is below 6.9 thousand miles.',
    ],
    answerIndex: 0,
    rationale: 'While (2.1, 6.9) gives convincing evidence that Brand A lasts longer than Brand B (since the entire interval is above 0), values between 2.1 and 5.0 thousand miles are plausible. Thus the interval does NOT prove an advantage of at least 5,000 miles.',
    choiceRationales: [
      'Best answer. Plausible values from 2.1 to 4.99 thousand miles fall below 5,000, so the >= 5,000-mile claim is not established.',
      'Excluding 0 establishes a difference above 0, not a difference exceeding an arbitrary higher benchmark like 5,000 miles.',
      '5.0 lying inside the interval makes it plausible, but so are values from 2.1 to 4.9 thousand miles; supporting at least 5,000 would require every plausible value to be 5.0 or more.',
      'The midpoint is always below the upper endpoint; the relevant benchmark is whether the entire interval lies above 5.0.',
    ],
  },
  // 4.8 transfer
  {
    topicId: '4.8',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'Distinguish statistical significance from practical significance',
    prompt: 'In a massive study of 40,000 students, a pricey tutoring app raises mean exam scores by 0.6 points out of 100, with a 95 percent CI of (0.4, 0.8) and p-value < 0.0001. How should school leaders interpret this result?',
    choices: [
      'Statistically significant due to huge n, yet practically tiny.',
      'Neither statistically nor practically significant due to low gain.',
      'Practically transformative because the p-value is under 0.0001.',
      'Unreliable because large sample sizes inflate standard error.',
    ],
    answerIndex: 0,
    rationale: 'A p-value < 0.0001 shows the tiny 0.6-point gain is very unlikely due to chance alone (statistically significant), driven by huge sample size n = 40,000. However, a 0.4 to 0.8 point shift on a 100-point test may not justify major spending (low practical significance).',
    choiceRationales: [
      'Best answer. Huge n makes a 0.6-point effect statistically significant, but effect size determines practical value.',
      'The interval (0.4, 0.8) clearly excludes 0 and p < 0.0001, so the difference is definitely statistically significant.',
      'A tiny p-value measures strength of evidence against H0 = 0, not the real-world magnitude or cost-effectiveness of the gain.',
      'Larger samples shrink the standard error, because SE involves dividing by sqrt(n); a sample of 40,000 makes the estimate more precise, which is why even a tiny gain shows up clearly.',
    ],
  },
  // 4.9 depth
  {
    topicId: '4.9',
    slice: 'depth',
    practiceId: '1.F',
    cognitiveProcess: 'Formulate hypotheses and check conditions for a two-sample t-test',
    prompt: 'Two independent random samples of 35 electric scooters from Brand P and 40 from Brand Q are tested to see whether Brand P has a higher mean battery range than Brand Q. Which hypotheses and shape condition justification are correct?',
    choices: [
      'H0: mu_P = mu_Q vs. Ha: mu_P > mu_Q; both n >= 30 satisfy CLT.',
      'H0: x-bar_P = x-bar_Q vs. Ha: x-bar_P > x-bar_Q; n1 + n2 >= 30.',
      'H0: mu_diff = 0 vs. Ha: mu_diff > 0; paired differences normal.',
      'H0: mu_P = mu_Q vs. Ha: mu_P != mu_Q; requires np >= 10 each.',
    ],
    answerIndex: 0,
    rationale: 'The test compares population means mu_P and mu_Q with one-sided upper alternative Ha: mu_P > mu_Q. Because BOTH independent sample sizes meet the CLT threshold (n_P = 35 >= 30 and n_Q = 40 >= 30), the Normal/Large Sample condition is satisfied.',
    choiceRationales: [
      'Best answer. Population parameters mu_P and mu_Q belong in H0/Ha, and both n = 35 and n = 40 satisfy the n >= 30 CLT rule.',
      'Hypotheses must state population means (mu), never sample means (x-bar), and each sample separately checks shape/size.',
      'mu_diff applies to matched-pairs designs rather than two independent samples of different sizes (35 and 40).',
      'Testing whether Brand P is higher calls for a one-sided Ha, and np >= 10 is the Large Counts rule for proportions, not means.',
    ],
  },
  // 4.10 transfer (mathCheck #37)
  {
    topicId: '4.10',
    slice: 'transfer',
    practiceId: '3.E',
    cognitiveProcess: 'Compute the two-sample t-test statistic and conservative degrees of freedom',
    prompt: 'In a randomized experiment, Treatment 1 (n1 = 16) has mean reaction time 240 ms (s1 = 12 ms) and Treatment 2 (n2 = 25) has mean 250 ms (s2 = 20 ms). What are the two-sample t-statistic for x-bar1 - x-bar2 and the conservative degrees of freedom?',
    choices: [
      't = -2.00 with conservative df = 15.',
      't = -2.00 with conservative df = 24.',
      't = -1.43 with conservative df = 15.',
      't = -2.00 with conservative df = 39.',
    ],
    answerIndex: 0,
    rationale: 'Compute SE = sqrt(12^2 / 16 + 20^2 / 25) = sqrt(9 + 16) = sqrt(25) = 5.0 ms. Thus t = (240 - 250) / 5.0 = -2.00. The conservative degrees of freedom take the smaller of n1 - 1 and n2 - 1: min(15, 24) = 15.',
    choiceRationales: [
      'Best answer. SE = sqrt(9 + 16) = 5.0 yields t = -10/5 = -2.00, and conservative df = min(16 - 1, 25 - 1) = 15.',
      'df = 24 uses the larger group; the conservative rule takes the smaller of n1 - 1 and n2 - 1 so the critical value is never too small and the stated confidence or significance level is protected.',
      '-1.43 = -10 / 7 adds the two standard errors, 3 + 4; for independent samples the variances add, so the SE is sqrt(3^2 + 4^2) = 5, not the sum of the SEs.',
      'df = 39 = n1 + n2 - 2 belongs to the pooled test that assumes equal variances; with s1 = 12 and s2 = 20, the unpooled test with a conservative df is the appropriate choice.',
    ],
    mathCheck: () => {
      const se = Math.sqrt((12 * 12) / 16 + (20 * 20) / 25);
      const t = (240 - 250) / se;
      assertClose(se, 5.0, 1e-9, 'u4-4.10 se');
      assertClose(t, -2.0, 1e-9, 'u4-4.10 t');
      assertClose(Math.min(16 - 1, 25 - 1), 15, 1e-9, 'u4-4.10 df');
    },
  },
  // 4.10 transfer (mathCheck #38)
  {
    topicId: '4.10',
    slice: 'transfer',
    practiceId: '4.E',
    cognitiveProcess: 'Evaluate a randomized experiment conclusion from a two-sample t-test',
    prompt: 'An experiment randomly assigns 60 volunteer cyclists to Training Plan A (n = 30, mean gain 18.4 W, s = 5.0 W) or Plan B (n = 30, mean gain 15.2 W, s = 5.0 W). The two-sided test gives t = 2.48 and p-value = 0.016. What conclusion is justified at alpha = 0.05?',
    choices: [
      'Reject H0; convincing evidence Plan A causes larger gain for such cyclists.',
      'Fail to reject H0; p-value 0.016 exceeds the 0.01 threshold.',
      'Reject H0; convincing evidence Plan A works best for every adult.',
      'Reject H0; there is only a 1.6 percent chance both plans are equal.',
    ],
    answerIndex: 0,
    rationale: 'Here SE = sqrt(25/30 + 25/30) = 1.291 and t = (18.4 - 15.2) / 1.291 = 2.479, with p = 0.016 < 0.05. Rejecting H0 supports a causal advantage of Plan A for cyclists like these volunteers, without generalizing to all adults.',
    choiceRationales: [
      'Best answer. Because p = 0.016 < 0.05 in a randomized experiment, Plan A causes higher mean gain among similar cyclists.',
      'The test is run at the stated alpha = 0.05, not 0.01; switching to a stricter level after seeing the p-value changes the rules, and 0.016 is below the stated 0.05.',
      'Because subjects were volunteer cyclists rather than a random sample of all adults, broad population generalization is unsupported.',
      'A p-value is computed assuming H0 is true: it is the chance of results this extreme if the plans were equal, not the probability that the plans are equal.',
    ],
    mathCheck: () => {
      const se = Math.sqrt(25 / 30 + 25 / 30);
      const t = (18.4 - 15.2) / se;
      assertClose(t, 2.4787, 1e-3, 'u4-4.10 t2');
    },
  },
];

const WAVE7_UNIT5_ITEMS = [
  // 5.1 depth
  {
    topicId: '5.1',
    slice: 'depth',
    practiceId: '2.A',
    cognitiveProcess: 'Describe form, direction, strength, and unusual features of a scatterplot',
    prompt: 'A scatterplot of daily store foot traffic (x) versus ice-cream sales (y) follows a tight upward-curving parabolic band with one cold holiday showing very high traffic but low sales. Which description captures all four scatterplot features?',
    choices: [
      'Strong, positive, curved nonlinear form with one high-x low-y outlier.',
      'Strong, negative, linear form with no unusual observations.',
      'Weak, positive, linear form because a parabola has low slope.',
      'Strong, positive, linear form with one high-leverage confirming point.',
    ],
    answerIndex: 0,
    rationale: 'A complete scatterplot description covers direction (positive), form (curved/nonlinear), strength (strong because points hug the curve tightly), and unusual features (the cold-holiday outlier breaking the overall pattern).',
    choiceRationales: [
      'Best answer. It accurately reports strength (strong), direction (positive), form (curved nonlinear), and the outlier.',
      'Upward-sloping sales with traffic is positive rather than negative, and a parabolic band is nonlinear rather than linear.',
      'Strength describes how tightly points follow the pattern, not how steep it is; a tight curved band is a strong nonlinear relationship, and this description also omits the holiday outlier.',
      'A parabolic trend is nonlinear, and a point with low sales despite high traffic departs sharply from the curve rather than confirming it.',
    ],
  },
  // 5.1 transfer
  {
    topicId: '5.1',
    slice: 'transfer',
    practiceId: '2.B',
    cognitiveProcess: 'Evaluate a residual plot for linearity and constant variance',
    prompt: 'After fitting a least-squares line to predict bridge vibration amplitude from truck weight, the residual plot shows residuals tightly clustered near zero for light trucks but fanning outward widely for heavy trucks. What does this pattern signal?',
    choices: [
      'Non-constant variance (heteroscedasticity), violating equal-spread.',
      'A strong quadratic curve requiring an exact linear transformation.',
      'Perfect linear model conditions because residuals average to zero.',
      'A calculation error because residuals must stay inside +/- 1 SD.',
    ],
    answerIndex: 0,
    rationale: 'A megaphone or fan shape in a residual plot indicates that the spread of residuals grows with x, violating the equal-variance condition for linear regression inference and reducing prediction precision at high truck weights.',
    choiceRationales: [
      'Best answer. Fanning residuals show unequal vertical spread across x, violating the constant-variance condition.',
      'A fan shape means the spread of residuals changes with x; curvature would show up as a systematic U or arch in the residuals, and the usual remedy for curvature is a transformation.',
      'Residuals from any least-squares line always sum to zero even when variance or linearity assumptions fail badly.',
      'Residuals naturally take values beyond +/- 1 SD; the violation here is unequal spread across x, not a calculation bug.',
    ],
  },
  // 5.1 depth
  {
    topicId: '5.1',
    slice: 'depth',
    practiceId: '2.A',
    cognitiveProcess: 'Distinguish explanatory and response roles in bivariate data',
    prompt: 'Marine biologists study whether ocean surface temperature explains bleaching severity index in coral reefs. Which variable belongs on the horizontal axis and why?',
    choices: [
      'Ocean surface temperature, because it is the explanatory variable.',
      'Bleaching severity index, because it has wider numerical range.',
      'Either variable arbitrarily, because LSRL equations are symmetric.',
      'Bleaching severity index, because outcomes always sit on the x-axis.',
    ],
    answerIndex: 0,
    rationale: 'By convention, the explanatory (predictor) variable—here ocean surface temperature—is plotted on the horizontal x-axis to predict or explain changes in the response variable (bleaching severity) on the vertical y-axis.',
    choiceRationales: [
      'Best answer. The explanatory variable (ocean surface temperature) belongs on the horizontal x-axis.',
      'Axis assignment is governed by explanatory versus response roles, never by which variable has a wider numerical range.',
      'Correlation is symmetric in x and y, but the least-squares line is not; swapping the variables gives a different line, because the line minimizes vertical distances for whichever variable is plotted as y.',
      'Outcomes go on the vertical axis: the response variable is plotted as y so the graph shows how it changes as the explanatory variable on the horizontal axis changes.',
    ],
  },
  // 5.2 depth (mathCheck #39)
  {
    topicId: '5.2',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'Recover signed correlation r from r-squared and regression slope',
    prompt: 'A least-squares regression predicting battery charge retention y (percent) from charge cycles x has equation y-hat = 98.4 - 0.045x and coefficient of determination r^2 = 0.8464. What is the correlation coefficient r?',
    choices: [
      'r = -0.92, matching the negative slope and sqrt(0.8464).',
      'r = +0.92, taking the positive square root of r^2.',
      'r = -0.8464, negating r^2 directly without a square root.',
      'r = -0.045, equating correlation with the regression slope.',
    ],
    answerIndex: 0,
    rationale: 'Because r = +/- sqrt(r^2) and r always carries the same sign as the regression slope b1 = -0.045, we compute r = -sqrt(0.8464) = -0.92, indicating a strong negative linear association.',
    choiceRationales: [
      'Best answer. Taking sqrt(0.8464) = 0.92 and matching the negative slope (-0.045) gives r = -0.92.',
      'A positive r contradicts the negative regression slope (-0.045), which proves retention decreases as cycles increase.',
      '-0.8464 is minus r-squared, not r; r-squared is the square of the correlation, so r has the size of its square root and the sign of the regression slope.',
      '-0.045 is the slope, which is measured in percent per cycle and depends on units; r is unitless, always between -1 and 1, and equals the slope only when both variables have the same SD.',
    ],
    mathCheck: () => {
      assertClose(-Math.sqrt(0.8464), -0.92, 1e-9, 'u5-5.2 r');
    },
  },
  // 5.2 transfer
  {
    topicId: '5.2',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'Identify invariance of correlation r under linear unit conversions',
    prompt: 'The correlation between house floor area in square feet (x) and heating bill in U.S. dollars (y) is r = 0.78. If area is converted to square meters (x* = 0.0929x) and bills are shifted up by a flat $25 surcharge (y* = y + 25), what is the new correlation?',
    choices: [
      'r remains exactly 0.78 because positive linear rescaling preserves z-scores.',
      'r drops to 0.0725 because x is multiplied by 0.0929.',
      'r increases above 0.78 because $25 is added to every y value.',
      'r becomes negative because square meters are smaller numbers.',
    ],
    answerIndex: 0,
    rationale: 'Correlation is defined purely from standardized z-scores (z_x and z_y). Multiplying x by a positive constant and adding a constant to y leave every z-score unchanged, so r stays exactly 0.78.',
    choiceRationales: [
      'Best answer. Positive linear unit conversions and additive shifts leave z-scores—and thus correlation r—strictly unchanged.',
      'Unlike regression slope b1, correlation r is unitless and does not multiply by conversion factor 0.0929.',
      'Adding $25 to every bill moves all the y-values up together, so each bill\'s distance from the mean bill is unchanged; z-scores, and therefore r, stay exactly the same.',
      'Multiplying by a positive constant (0.0929 > 0) preserves direction; only multiplying one variable by a negative flips r.',
    ],
  },
  // 5.2 depth
  {
    topicId: '5.2',
    slice: 'depth',
    practiceId: '2.D',
    cognitiveProcess: 'Recognize sensitivity of correlation r to outliers and high-leverage points',
    prompt: 'Twenty scatter points form a tight circular cloud near (5, 5) with correlation r = 0.05. Adding a single extreme point at (40, 40) raises the correlation to r = 0.94. What property of correlation does this demonstrate?',
    choices: [
      'Correlation r is non-resistant and can be inflated by one outlier.',
      'Adding any single observation always proves a strong linear law.',
      'Correlation r is resistant to extreme points far from (x-bar, y-bar).',
      'A high correlation near 0.94 guarantees the cloud itself is linear.',
    ],
    answerIndex: 0,
    rationale: 'Because r averages products of z-scores, one point with very large z_x and z_y dominates the sum and can create an illusory r near 1 even when the main cloud has virtually no linear trend, demonstrating that r is non-resistant.',
    choiceRationales: [
      'Best answer. A single point far from the cloud can inflate r dramatically, proving correlation is not resistant to outliers.',
      'An extreme point creates an artificial two-cluster line rather than proving a genuine linear law across the domain.',
      'Correlation is not resistant: one point far from the cloud has very large z-scores in both directions, so its product dominates the sum and can push r from near 0 to near 1.',
      'r = 0.94 here is created by a single point; the cloud of 20 points has r near 0, so a high correlation says nothing certain about the shape of most of the data. Always look at the plot.',
    ],
  },
  // 5.3 depth (mathCheck #40)
  {
    topicId: '5.3',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'Derive the LSRL slope and intercept from summary statistics',
    prompt: 'For 40 runners, weekly mileage x has mean 25 mi and SD 5 mi, while 10K finish time y has mean 46 min and SD 4 min, with correlation r = -0.80. What is the equation of the least-squares regression line predicting finish time from mileage?',
    choices: [
      'y-hat = 62.0 - 0.64x, passing through (25, 46).',
      'y-hat = 71.0 - 1.00x, swapping s_x and s_y in the slope.',
      'y-hat = 30.0 + 0.64x, dropping the negative sign on r.',
      'y-hat = 46.0 - 0.64x, setting the y-intercept equal to y-bar.',
    ],
    answerIndex: 0,
    rationale: 'The slope is b1 = r(s_y / s_x) = -0.80(4 / 5) = -0.64 min/mi. Since the LSRL always passes through (x-bar, y-bar) = (25, 46), the y-intercept is b0 = y-bar - b1(x-bar) = 46 - (-0.64)(25) = 46 + 16 = 62.0, giving y-hat = 62.0 - 0.64x.',
    choiceRationales: [
      'Best answer. b1 = -0.80(4/5) = -0.64 and b0 = 46 - (-0.64)(25) = 62.0, yielding y-hat = 62.0 - 0.64x.',
      '-1.00 = -0.80(5/4) puts s_x over s_y; the slope converts a change in miles into minutes, so it must be r times s_y / s_x, and the intercept then changes as well.',
      'Dropping the negative sign on r predicts slower finish times for higher mileage, contradicting r = -0.80.',
      'Setting the intercept to 46 makes the line pass through (0, 46) instead of (25, 46); the least-squares line goes through the point of means, so the intercept is y-bar minus the slope times x-bar.',
    ],
    mathCheck: () => {
      const b1 = -0.80 * (4 / 5);
      const b0 = 46 - b1 * 25;
      assertClose(b1, -0.64, 1e-9, 'u5-5.3 b1');
      assertClose(b0, 62.0, 1e-9, 'u5-5.3 b0');
    },
  },
  // 5.3 transfer (mathCheck #41)
  {
    topicId: '5.3',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'Compute a prediction and residual and classify over/underprediction',
    prompt: 'A regression line predicting monthly electricity cost y (dollars) from average outdoor temperature x (F) in summer is y-hat = -65 + 2.8x. One month had x = 80 F and actual bill y = $148. What is the residual, and did the model overpredict or underpredict?',
    choices: [
      'Residual = -$11; the model overpredicted the bill by $11.',
      'Residual = +$11; the model underpredicted the bill by $11.',
      'Residual = -$11; the model underpredicted the bill by $11.',
      'Residual = +$148; the model predicted $0 for that month.',
    ],
    answerIndex: 0,
    rationale: 'First compute predicted bill y-hat = -65 + 2.8(80) = -65 + 224 = $159. The residual is e = y - y-hat = 148 - 159 = -$11. Because predicted ($159) exceeded actual ($148), the model overpredicted the electricity bill by $11.',
    choiceRationales: [
      'Best answer. y-hat = $159 gives residual e = 148 - 159 = -$11, meaning the line overpredicted by $11.',
      '+$11 computes predicted minus actual; a residual is actual minus predicted, so when the line\'s prediction is larger than the actual bill the residual must be negative.',
      'A negative residual means the actual bill fell below the predicted bill, so the line guessed too high; calling that underprediction reverses what the sign of a residual tells you.',
      '+$148 treats the prediction as $0; the residual compares the actual bill with the line\'s prediction at x = 80, which is -65 + 2.8(80), not zero.',
    ],
    mathCheck: () => {
      const yhat = -65 + 2.8 * 80;
      const resid = 148 - yhat;
      assertClose(yhat, 159, 1e-9, 'u5-5.3 yhat');
      assertClose(resid, -11, 1e-9, 'u5-5.3 resid');
    },
  },
  // 5.3 transfer
  {
    topicId: '5.3',
    slice: 'transfer',
    practiceId: '2.D',
    cognitiveProcess: 'Identify the danger of extrapolation outside the observed x-domain',
    prompt: 'A botanist fits a linear model predicting sapling height (cm) from age (months) using seedlings aged 2 to 14 months and uses the equation to predict height at age 120 months (10 years). Why is this prediction unreliable?',
    choices: [
      'It is extrapolation far past 14 months where growth may turn nonlinear.',
      'It violates the condition that correlation must exceed 0.90 first.',
      'Regression lines can predict only integer values of the x-variable.',
      'The y-intercept must equal zero before predicting beyond 12 months.',
    ],
    answerIndex: 0,
    rationale: 'Predicting at x = 120 months goes far beyond the observed data domain of 2 to 14 months (extrapolation). Tree growth rates typically slow and curve over ten years, so linear trends observed in early months rarely persist that far out.',
    choiceRationales: [
      'Best answer. Extrapolating to 120 months assumes a linear pattern holds far outside the observed 2-to-14-month range.',
      'Even a high r inside 2 to 14 months does not justify extrapolating far outside the observed x-values.',
      'A regression line accepts any x-value, whole or fractional; restricting x to integers is not a rule of regression, so it cannot explain why this particular prediction is untrustworthy.',
      'A nonzero y-intercept does not cause the issue; predicting far beyond the sampled x-range is the core flaw.',
    ],
  },
  // 5.4 depth
  {
    topicId: '5.4',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'Interpret regression slope and y-intercept accurately in context',
    prompt: 'An LSRL predicting used-car price y (dollars) from odometer mileage x (thousands of miles) is y-hat = 28,400 - 215x for cars driven 10 to 120 thousand miles. Which interpretation of the slope -215 is statistically accurate?',
    choices: [
      'Predicted price drops by $215 on average per additional 1,000 miles.',
      'Every additional 1,000 miles causes a car price to drop exactly $215.',
      'Every additional $1 in price lowers mileage by 215 thousand miles.',
      'A brand-new car with zero miles sells for -$215 on average.',
    ],
    answerIndex: 0,
    rationale: 'Slope interpretations must use non-deterministic language ("predicted" or "on average"), state the unit increase in x (+1 thousand miles), and give the corresponding change in y (-$215) without claiming exact causation.',
    choiceRationales: [
      'Best answer. It correctly uses predicted/average language and pairs a 1,000-mile increase in x with a $215 drop in y-hat.',
      'Regression models describe average trends, not exact deterministic drops or proven causation for every single vehicle.',
      'This reverses x and y; slope measures change in predicted y per 1-unit increase in x, not vice versa.',
      'The value of y-hat at x = 0 is the intercept, $28,400, not the slope; the slope describes a change in predicted price, not a price at any single mileage.',
    ],
  },
  // 5.4 transfer (mathCheck #42)
  {
    topicId: '5.4',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'Compute and interpret r-squared from SSE and SST in regression output',
    prompt: 'A linear regression predicting daily bakery revenue from foot traffic has total sum of squares SST = 8,000 and sum of squared residuals SSE = 1,440. What is r^2, and what does it mean in context?',
    choices: [
      'r^2 = 0.82; 82 percent of revenue variability is explained by the line.',
      'r^2 = 0.18; 18 percent of revenue variability is explained by the line.',
      'r^2 = 0.906; 90.6 percent of points fall directly on the line.',
      'r^2 = 0.82; 82 percent of foot traffic is caused by bakery revenue.',
    ],
    answerIndex: 0,
    rationale: 'The coefficient of determination is r^2 = 1 - SSE / SST = 1 - 1,440 / 8,000 = 1 - 0.18 = 0.82. This means 82 percent of the variability in daily bakery revenue is accounted for by the linear relationship with foot traffic.',
    choiceRationales: [
      'Best answer. r^2 = 1 - 1,440/8,000 = 0.82, meaning 82 percent of revenue variation is explained by the linear model.',
      '0.18 = SSE / SST is the fraction of revenue variability left unexplained by the line; the explained fraction is what remains after removing that share from the whole.',
      '0.906 = sqrt(0.82) is |r|, and neither r nor r^2 measures the percentage of data points lying on the line.',
      'r^2 describes the share of variation in the response, revenue, explained by the linear model; it says nothing about causation, and this wording also reverses the roles of the two variables.',
    ],
    mathCheck: () => {
      assertClose(1 - 1440 / 8000, 0.82, 1e-9, 'u5-5.4 r2');
    },
  },
  // 5.4 transfer
  {
    topicId: '5.4',
    slice: 'transfer',
    practiceId: '4.B',
    cognitiveProcess: 'Interpret standard deviation of residuals s in context',
    prompt: 'For a regression predicting apartment utility cost (dollars) from floor area (square feet), computer output reports s = 14.5 and r^2 = 0.74. Which statement correctly interprets s = 14.5?',
    choices: [
      'Actual utility costs typically vary from LSRL predictions by about $14.50.',
      'Predicted utility cost increases by $14.50 per extra square foot.',
      'Exactly 14.5 percent of utility variation remains unexplained by area.',
      'The average residual across all sampled apartments equals +$14.50.',
    ],
    answerIndex: 0,
    rationale: 'The standard deviation of residuals s measures the typical size of a prediction error (y - y-hat): actual apartment utility costs typically deviate from the least-squares regression line predictions by approximately $14.50.',
    choiceRationales: [
      'Best answer. Residual standard deviation s = $14.50 gives the typical magnitude of prediction errors around the LSRL.',
      'The change in predicted cost per extra square foot is the slope b1; s is the typical size of a residual, so it describes prediction error, not a rate of change.',
      'Unexplained variation percentage is (1 - r^2) * 100 = 26 percent, whereas s is measured in response units (dollars).',
      'Least-squares residuals always average exactly 0, because the line balances points above and below it; s instead measures the typical size of residuals, ignoring their signs.',
    ],
  },
  // 5.5 depth
  {
    topicId: '5.5',
    slice: 'depth',
    practiceId: '2.D',
    cognitiveProcess: 'Distinguish high-leverage points from vertical outliers and influential points',
    prompt: 'In a regression of exam score (y) on study hours (x) where most students studied 2 to 10 hours, Student K studied 28 hours and scored well below the line extrapolated from the other students. How does Student K affect the LSRL?',
    choices: [
      'High leverage and influential: pulls the slope sharply downward.',
      'High leverage only: leaves the slope unchanged because x is large.',
      'Vertical outlier only: shifts the y-intercept without changing slope.',
      'Non-influential: increases r^2 because x = 28 extends the range.',
    ],
    answerIndex: 0,
    rationale: 'Student K has an extreme x-value (28 hours vs. 2-10 hours), giving high leverage. Because their score falls far below the main linear trend, that high-leverage point exerts strong torque and pulls the least-squares slope sharply downward, making it influential.',
    choiceRationales: [
      'Best answer. An extreme x-value far off the existing line has high leverage and pulls the regression slope downward.',
      'A high-leverage point leaves the slope unchanged only when it lies directly along the existing line, not far below it.',
      'Because x = 28 is far from x-bar, Student K primarily tilts the slope rather than acting as a central vertical outlier.',
      'A point far below the trend weakens the linear fit and pulls the line toward itself, so it lowers r^2 and changes the slope; a wider x-range helps only when the new point follows the pattern.',
    ],
  },
  // 5.5 depth (mathCheck #43)
  {
    topicId: '5.5',
    slice: 'depth',
    practiceId: '3.E',
    cognitiveProcess: 'Compute the t-statistic and df for a regression slope hypothesis test',
    prompt: 'From a random sample of n = 22 coffee shops, regression output for predicting daily sales from storefront width gives slope b1 = 18.6, SE(b1) = 6.2, and intercept b0 = 120. For testing H0: beta1 = 0 vs. Ha: beta1 != 0, what are the test statistic t and df?',
    choices: [
      't = 3.00 with df = 20, rejecting H0 at alpha = 0.05.',
      't = 3.00 with df = 21, using n - 1 instead of n - 2.',
      't = 0.33 with df = 20, inverting b1 and SE(b1).',
      't = 19.35 with df = 20, using b0 instead of b1.',
    ],
    answerIndex: 0,
    rationale: 'The test statistic for population slope is t = (b1 - 0) / SE(b1) = 18.6 / 6.2 = 3.00. Simple linear regression estimates two parameters (b0 and b1), leaving df = n - 2 = 22 - 2 = 20; P(|t_20| >= 3.00) = 0.007 < 0.05, so reject H0.',
    choiceRationales: [
      'Best answer. t = 18.6 / 6.2 = 3.00 with df = n - 2 = 20, giving two-sided p = 0.007 < 0.05.',
      'Linear regression slope inference uses df = n - 2 = 20 rather than n - 1 = 21 because both slope and intercept are estimated.',
      '0.33 = 6.2 / 18.6 inverts the statistic; t counts how many standard errors the slope estimate lies from 0, so b1 goes in the numerator and SE(b1) in the denominator.',
      '19.35 = 120 / 6.2 uses the intercept b0; the hypothesis concerns the slope beta1, so the statistic must be built from the slope estimate b1 and its own standard error.',
    ],
    mathCheck: () => {
      assertClose(18.6 / 6.2, 3.0, 1e-9, 'u5-5.5 t slope');
      assertClose(22 - 2, 20, 1e-9, 'u5-5.5 df');
    },
  },
  // 5.5 transfer (mathCheck #44)
  {
    topicId: '5.5',
    slice: 'transfer',
    practiceId: '4.C',
    cognitiveProcess: 'Construct a confidence interval for the population regression slope',
    prompt: 'A regression of plant growth (mm) on fertilizer dose (g) across n = 17 plots gives slope b1 = 3.40 and SE(b1) = 0.50. Using t* = 2.131 (df = 15), what is the 95 percent confidence interval for the true slope beta1?',
    choices: [
      '3.40 plus or minus 1.066, or (2.334, 4.466) mm per gram.',
      '3.40 plus or minus 0.980, using z* = 1.96 instead of t*.',
      '3.40 plus or minus 0.258, dividing SE(b1) by sqrt(17) again.',
      '3.40 plus or minus 1.060, using df = 16 (t* = 2.120).',
    ],
    answerIndex: 0,
    rationale: 'Because SE(b1) = 0.50 already incorporates sample size, the 95 percent CI for beta1 is b1 +/- t* * SE(b1) with df = n - 2 = 15: 3.40 +/- 2.131(0.50) = 3.40 +/- 1.0655, giving (2.334, 4.466) mm per gram.',
    choiceRationales: [
      'Best answer. With df = 17 - 2 = 15 and t* = 2.131, ME = 2.131(0.50) = 1.066, yielding (2.334, 4.466).',
      'Slope intervals require the t-distribution with df = n - 2 rather than the standard normal critical value z* = 1.96.',
      'SE(b1) from regression output is already a standard error and must never be divided by sqrt(n) a second time.',
      '1.060 = 2.120(0.50) uses df = n - 1 = 16; a regression slope interval has df = n - 2 = 15 because two parameters are estimated, so t* = 2.131 and ME = 1.066.',
    ],
    mathCheck: () => {
      const me = 2.131 * 0.50;
      assertClose(3.40 - me, 2.3345, 1e-3, 'u5-5.5 ci lo');
      assertClose(3.40 + me, 4.4655, 1e-3, 'u5-5.5 ci hi');
      assertClose(2.120 * 0.50, 1.060, 1e-9, 'u5-5.5 df16 distractor');
      assertClose(1.96 * 0.50, 0.980, 1e-9, 'u5-5.5 z distractor');
    },
  },
  // 5.5 transfer
  {
    topicId: '5.5',
    slice: 'transfer',
    practiceId: '2.B',
    cognitiveProcess: 'Select a log transformation to linearize exponential growth data',
    prompt: 'A scatter of bacterial colony area y versus hours elapsed x curves steeply upward with constant multiplicative growth each hour, while plotting x versus ln(y) produces a tight straight line with random residuals. What model best fits the original data?',
    choices: [
      'An exponential model of the form ln(y-hat) = a + bx.',
      'A linear model y-hat = a + bx because ln(y) is linear.',
      'A power model ln(y-hat) = a + b ln(x) without testing ln(x).',
      'A quadratic model y-hat = a + bx^2 with constant additive growth.',
    ],
    answerIndex: 0,
    rationale: 'When transforming only the response variable y by taking ln(y) straightens the relationship against untransformed x, the underlying relationship is exponential: ln(y-hat) = a + bx, equivalently y-hat = e^a * (e^b)^x.',
    choiceRationales: [
      'Best answer. Straightening y against x via ln(y) indicates an exponential model ln(y-hat) = a + bx.',
      'Linearity in ln(y) versus x proves the raw (x, y) relationship is curved exponentially rather than linearly.',
      'A power model requires both variables to be log-transformed (ln(y) vs. ln(x)), whereas here x was left untransformed.',
      'A quadratic model describes growth whose rate changes by a steady amount, while constant multiplicative growth per hour, confirmed by a straight x versus ln(y) plot, is the signature of a different model.',
    ],
  },
];

module.exports = {
  WAVE7_UNIT4_ITEMS,
  WAVE7_UNIT5_ITEMS,
};
