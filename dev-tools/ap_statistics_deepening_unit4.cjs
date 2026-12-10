'use strict';

// 28 original AP Statistics deepening items for Unit 4:
// Inference for Quantitative Data: Means (Topics 4.1 - 4.10)
// Exact balance: 14 depth + 14 transfer.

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

const UNIT4_ITEMS = [
  // Topic 4.1 (2 items: 1 depth, 1 transfer)
  {
    topicId: '4.1',
    slice: 'depth',
    practiceId: '3.D',
    cognitiveProcess: 'calculate',
    prompt: 'Cereal box weights follow a Normal distribution with mean 360 g and SD 12 g. For an SRS of 16 boxes, what is the probability that the sample mean weight x-bar exceeds 366 g?',
    choices: [
      '0.3085, dividing by sigma = 12 instead of the sampling SD of 3 g',
      '0.0228, using z = (366 - 360) / (12 / sqrt(16)) = 2.00',
      '0.9772, reporting the lower-tail area below z = 2.00 instead',
      '0.0455, doubling the upper-tail probability for a one-sided question',
    ],
    answerIndex: 1,
    rationale: 'Because box weights are Normal, x-bar ~ N(360, 12 / sqrt(16) = 3). Thus z = (366 - 360) / 3 = 2.00, and P(Z > 2.00) = 1 - 0.9772 = 0.0228.',
    choiceRationales: [
      '0.3085 uses z = (366 - 360) / 12 = 0.50, which computes the probability for a single box rather than the sample mean of 16 boxes.',
      'Best answer. Because box weights are Normal, x-bar ~ N(360, 12 / sqrt(16) = 3). Thus z = (366 - 360) / 3 = 2.00, and P(Z > 2.00) = 1 - 0.9772 = 0.0228.',
      '0.9772 is P(x-bar < 366), the probability that the sample mean is below 366 g rather than exceeding 366 g.',
      'Doubling the tail gives P(|x-bar - 360| > 6), a two-sided probability; the question asks only whether x-bar exceeds 366 g, so only the upper tail beyond z = 2.00 belongs in the answer.',
    ],
    mathCheck: () => {
      const se = 12 / Math.sqrt(16);
      const z = (366 - 360) / se;
      const p = 1 - normCdf(z);
      if (Math.abs(se - 3) > 1e-12 || Math.abs(z - 2) > 1e-12 || Math.abs(p - 0.02275) > 1e-4) {
        throw new Error('U4-4.1a xbar prob mismatch');
      }
    },
  },
  {
    topicId: '4.1',
    slice: 'transfer',
    practiceId: '4.C',
    cognitiveProcess: 'calculate',
    prompt: 'A quality engineer wants to cut the standard deviation of the sample mean x-bar to one-third of its current value while sampling from the same large population. By what factor must the sample size n be multiplied?',
    choices: [
      'Multiply n by 3, because SD(x-bar) decreases linearly with sample size',
      'Multiply n by 6, because both tails of the sampling curve must narrow',
      'Multiply n by 9, because SD(x-bar) = sigma / sqrt(n) scales with 1/sqrt(n)',
      'Multiply n by 27, because variance scales with the cube root of n',
    ],
    answerIndex: 2,
    rationale: 'Since SD(x-bar) = sigma / sqrt(n), dividing SD(x-bar) by 3 requires sqrt(n_new) = 3 * sqrt(n_old), so n_new = 9 * n_old.',
    choiceRationales: [
      'Tripling n divides SD(x-bar) only by sqrt(3), about 1.73, leaving 0.577 of its old value; this treats the standard deviation as if it fell in direct proportion to sample size.',
      'Multiplying n by 6 divides SD(x-bar) by sqrt(6), about 2.45, so it falls to about 0.41 of its old value; spread shrinks with the square root of n, not with any simple multiple of n.',
      'Best answer. Since SD(x-bar) = sigma / sqrt(n), dividing SD(x-bar) by 3 requires sqrt(n_new) = 3 * sqrt(n_old), so n_new = 9 * n_old.',
      'Multiplying n by 27 reduces SD(x-bar) by 1 / sqrt(27) = 0.192, far beyond the factor of 1/3 requested.',
    ],
    mathCheck: () => {
      const ratio = 1 / Math.sqrt(9);
      if (Math.abs(ratio - 1 / 3) > 1e-12) throw new Error('U4-4.1b factor 9 mismatch');
    },
  },

  // Topic 4.2 (3 items: 2 depth, 1 transfer)
  {
    topicId: '4.2',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'calculate',
    prompt: 'An SRS of n = 25 coffee bags has sample mean mass x-bar = 340.0 g and sample SD s = 6.0 g. Using t* = 2.064 (df = 24), what is the 95% confidence interval for the population mean mass?',
    choices: [
      '(337.52, 342.48) g, computed as 340.0 +/- 2.064 * (6.0 / sqrt(25))',
      '(337.65, 342.35) g, using z* = 1.96 instead of t* = 2.064 for unknown sigma',
      '(327.62, 352.38) g, omitting the division by sqrt(25) = 5 in the SE',
      '(339.50, 340.50) g, dividing s = 6.0 by n = 25 instead of sqrt(25)',
    ],
    answerIndex: 0,
    rationale: 'Standard error is SE = s / sqrt(n) = 6.0 / 5 = 1.20 g. The margin of error is 2.064 * 1.20 = 2.4768 g, producing 340.0 +/- 2.48 = (337.52, 342.48) g.',
    choiceRationales: [
      'Best answer. Standard error is SE = s / sqrt(n) = 6.0 / 5 = 1.20 g. The margin of error is 2.064 * 1.20 = 2.4768 g, producing 340.0 +/- 2.48 = (337.52, 342.48) g.',
      '(337.65, 342.35) uses z* = 1.96, which ignores extra uncertainty from estimating sigma with sample SD s.',
      '(327.62, 352.38) uses a margin of 2.064 * 6.0 = 12.38 g, treating the spread of individual bags as the spread of the sample mean; the standard error divides s by sqrt(25) = 5.',
      '(339.50, 340.50) divides s by n = 25, giving 0.24 g, which makes the interval far too narrow; the standard error of a mean shrinks with the square root of n, so s is divided by 5.',
    ],
    mathCheck: () => {
      const se = 6.0 / Math.sqrt(25);
      const me = 2.064 * se;
      const lo = 340 - me, hi = 340 + me;
      if (Math.abs(se - 1.2) > 1e-12 || Math.abs(lo - 337.5232) > 1e-4 || Math.abs(hi - 342.4768) > 1e-4) {
        throw new Error('U4-4.2a 1-sample t CI mismatch');
      }
    },
  },
  {
    topicId: '4.2',
    slice: 'depth',
    practiceId: '4.C',
    cognitiveProcess: 'compare',
    prompt: 'How does the t-distribution with df = 8 compare to the standard Normal distribution N(0, 1)?',
    choices: [
      'The t-distribution is right-skewed with a peak shifted above zero',
      'The t-distribution is symmetric at 0 with heavier tails and a lower peak',
      'The t-distribution has thinner tails and a taller peak centered at 0',
      'The t-distribution has mean equal to df = 8 and variance equal to 1',
    ],
    answerIndex: 1,
    rationale: 'Every t-distribution is unimodal and symmetric around 0, but because estimating sigma with s adds variability, a t-distribution with small df has heavier tails and a slightly lower peak than N(0, 1), approaching N(0, 1) as df grows.',
    choiceRationales: [
      'Every t-distribution is symmetric and centered at 0, just like the standard Normal; right skew describes distributions such as chi-square, which take only positive values.',
      'Best answer. Every t-distribution is unimodal and symmetric around 0, but because estimating sigma with s adds variability, a t-distribution with small df has heavier tails and a slightly lower peak than N(0, 1), approaching N(0, 1) as df grows.',
      'Having thinner tails would mean smaller critical values than z*, whereas t* is always larger than z* at the same confidence level because t-tails are heavier.',
      'The mean of a t-distribution is 0, not its degrees of freedom, and its variance is larger than 1 (df/(df - 2) = 8/6 here) because estimating sigma with s adds variability.',
    ],
  },
  {
    topicId: '4.2',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'calculate',
    prompt: 'Sixteen drivers test two tire pressures on the same track in random order. The 16 within-driver fuel economy differences (High - Standard) have mean d-bar = 1.40 mpg and SD s_d = 0.80 mpg. Using t* = 2.131 (df = 15), what is the 95% paired t-interval for mu_diff?',
    choices: [
      '(1.29, 1.51) mpg, dividing s_d by n = 16 instead of sqrt(16) = 4',
      '(1.01, 1.79) mpg, using z* = 1.96 instead of the df = 15 critical value',
      '(0.55, 2.25) mpg, multiplying by sqrt(2) as if two separate samples existed',
      '(0.97, 1.83) mpg, computed as 1.40 +/- 2.131 * (0.80 / sqrt(16))',
    ],
    answerIndex: 3,
    rationale: 'For paired differences, SE = s_d / sqrt(n) = 0.80 / 4 = 0.20 mpg. Margin of error is 2.131 * 0.20 = 0.4262 mpg, giving 1.40 +/- 0.43 = (0.97, 1.83) mpg.',
    choiceRationales: [
      '(1.29, 1.51) uses 0.80 / 16 = 0.05 as the standard error, which makes the interval far too narrow; the standard error of a mean difference divides s_d by the square root of n.',
      '(1.01, 1.79) uses z* = 1.96 for a margin of 0.392 mpg; with sigma estimated by s_d from only 16 differences, the critical value must come from the t-distribution with df = 15.',
      'A matched-pairs design analyzes a single list of 16 differences (one-sample t-interval on differences), so no sqrt(2) two-sample factor applies.',
      'Best answer. For paired differences, SE = s_d / sqrt(n) = 0.80 / 4 = 0.20 mpg. Margin of error is 2.131 * 0.20 = 0.4262 mpg, giving 1.40 +/- 0.43 = (0.97, 1.83) mpg.',
    ],
    mathCheck: () => {
      const se = 0.80 / Math.sqrt(16);
      const me = 2.131 * se;
      const lo = 1.40 - me, hi = 1.40 + me;
      if (Math.abs(se - 0.2) > 1e-12 || Math.abs(lo - 0.9738) > 1e-4 || Math.abs(hi - 1.8262) > 1e-4) {
        throw new Error('U4-4.2c paired t CI mismatch');
      }
    },
  },

  // Topic 4.3 (3 items: 1 depth, 2 transfer)
  {
    topicId: '4.3',
    slice: 'depth',
    practiceId: '3.E',
    cognitiveProcess: 'calculate',
    prompt: 'A 95% t confidence interval for the mean daily screen time of high school students is (4.16, 5.24) hours. What are the sample mean x-bar and margin of error ME?',
    choices: [
      'Sample mean x-bar = 4.70 hours and margin of error ME = 0.54 hours',
      'Sample mean x-bar = 4.70 hours and margin of error ME = 1.08 hours',
      'Sample mean x-bar = 4.16 hours and margin of error ME = 1.08 hours',
      'Sample mean x-bar = 4.70 hours and margin of error ME = 0.27 hours',
    ],
    answerIndex: 0,
    rationale: 'A symmetric t-interval is centered at x-bar = (4.16 + 5.24) / 2 = 4.70 hours, and its margin of error is half the total width: ME = (5.24 - 4.16) / 2 = 1.08 / 2 = 0.54 hours.',
    choiceRationales: [
      'Best answer. A symmetric t-interval is centered at x-bar = (4.16 + 5.24) / 2 = 4.70 hours, and its margin of error is half the total width: ME = (5.24 - 4.16) / 2 = 1.08 / 2 = 0.54 hours.',
      '1.08 hours is the full width of the interval (2 * ME), not the margin of error from the center to each endpoint.',
      '4.16 hours is the lower endpoint of the interval, not its center; a t-interval is built as estimate plus or minus margin, so the sample mean sits midway between the endpoints.',
      '0.27 hours is a quarter of the interval\'s width; the margin of error runs from the center to either endpoint, so it is half the width, and dividing by 4 understates it by half.',
    ],
    mathCheck: () => {
      const xbar = (4.16 + 5.24) / 2;
      const me = (5.24 - 4.16) / 2;
      if (Math.abs(xbar - 4.70) > 1e-12 || Math.abs(me - 0.54) > 1e-12) throw new Error('U4-4.3a CI center/ME mismatch');
    },
  },
  {
    topicId: '4.3',
    slice: 'transfer',
    practiceId: '4.F',
    cognitiveProcess: 'interpret',
    prompt: 'A lab constructs a 90% confidence interval of (11.8, 13.4) grams for the mean protein content of a snack bar. A coworker claims, "90% of all snack bars contain between 11.8 g and 13.4 g of protein." Why is this wrong?',
    choices: [
      'A 90% interval covers 95% of individual bars rather than 90% of bars',
      'The interval estimates the population mean protein content, not individual bar values',
      'Protein content is categorical, so a confidence interval for a mean cannot apply',
      'The coworker forgot to subtract 1 from the degrees of freedom when interpreting',
    ],
    answerIndex: 1,
    rationale: 'A confidence interval for mu estimates the population mean across all bars, which has much smaller spread (SE = s/sqrt(n)) than individual snack bars.',
    choiceRationales: [
      'A confidence interval for mu does not cover 95% of individual bars either; it targets the single population parameter mu.',
      'Best answer. A confidence interval for mu estimates the population mean across all bars, which has much smaller spread (SE = s/sqrt(n)) than individual snack bars.',
      'Protein content in grams is a quantitative measurement, so estimating its population mean is completely valid.',
      'The error is confusing the population mean with the distribution of individual observations, not a degrees-of-freedom calculation.',
    ],
  },
  {
    topicId: '4.3',
    slice: 'transfer',
    practiceId: '4.F',
    cognitiveProcess: 'justify',
    prompt: 'A shipping carrier promises a mean transit time of at most 3.0 days. An independent audit obtains a 95% t-interval for mu of (3.15, 3.65) days. Which statement is supported?',
    choices: [
      'The audit proves every package takes between 3.15 and 3.65 days to arrive',
      'There is not convincing evidence against the 3.0-day promise because 3.15 is close',
      'There is convincing evidence that the true mean transit time exceeds 3.0 days',
      'A 99% confidence interval from the same data would necessarily also exclude 3.0',
    ],
    answerIndex: 2,
    rationale: 'Because every value in the 95% confidence interval (3.15, 3.65) lies strictly above 3.0 days, 3.0 is not a plausible value for mu, providing convincing evidence that the true mean exceeds 3.0 days.',
    choiceRationales: [
      'The interval estimates the population mean transit time, not the range of every individual package delivery.',
      'Being numerically near 3.0 does not make 3.0 plausible; excluding 3.0 from the 95% confidence interval provides convincing evidence against mu <= 3.0.',
      'Best answer. Because every value in the 95% confidence interval (3.15, 3.65) lies strictly above 3.0 days, 3.0 is not a plausible value for mu, providing convincing evidence that the true mean exceeds 3.0 days.',
      'A 99% interval is wider than a 95% interval and could potentially stretch down to include 3.0 days depending on df and SE.',
    ],
  },

  // Topic 4.4 (3 items: 2 depth, 1 transfer)
  {
    topicId: '4.4',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'verify',
    prompt: 'A botanist collects a random sample of n = 14 seedling heights to run a one-sample t-test for mu. A dotplot of the 14 heights shows strong right skewness and one extreme high outlier. Should she proceed with the t-test?',
    choices: [
      'Yes, because t-procedures are completely unaffected by outliers at any n',
      'Yes, because random sampling alone guarantees a Normal sampling distribution',
      'No, because with n = 14 < 30, strong skew and an outlier violate the Normal condition',
      'No, because t-tests are only permitted when the population SD sigma is known',
    ],
    answerIndex: 2,
    rationale: 'When n < 30 and the population shape is unknown, one-sample t-procedures require sample data with no strong skewness or outliers; here n = 14 with strong right skew and an extreme outlier violates that condition.',
    choiceRationales: [
      'While t-procedures are robust to mild skewness for moderate n, extreme outliers and strong skewness at n = 14 seriously distort both x-bar and s.',
      'Random sampling prevents bias and supports independence, but it does not overcome strong skewness and an extreme outlier when n = 14.',
      'Best answer. When n < 30 and the population shape is unknown, one-sample t-procedures require sample data with no strong skewness or outliers; here n = 14 with strong right skew and an extreme outlier violates that condition.',
      'The t-test is specifically used when population sigma is unknown; if sigma were known, a z-test would be used instead.',
    ],
  },
  {
    topicId: '4.4',
    slice: 'depth',
    practiceId: '2.E',
    cognitiveProcess: 'identify',
    prompt: 'Twenty patients have blood pressure measured before and after taking a supplement. Defining d = After - Before, a clinician tests whether the supplement lowers mean blood pressure. Which hypotheses match?',
    choices: [
      'H0: mu_d = 0 vs. Ha: mu_d < 0, where mu_d is the true mean difference (After - Before)',
      'H0: mu_d = 0 vs. Ha: mu_d > 0, where mu_d is the true mean difference (After - Before)',
      'H0: d-bar = 0 vs. Ha: d-bar < 0, where d-bar is the observed sample mean difference',
      'H0: mu_after = mu_before vs. Ha: mu_after != mu_before using a two-sample test',
    ],
    answerIndex: 0,
    rationale: 'If the supplement lowers blood pressure, After values are smaller than Before values, so d = After - Before is negative. Thus H0: mu_d = 0 vs. Ha: mu_d < 0.',
    choiceRationales: [
      'Best answer. If the supplement lowers blood pressure, After values are smaller than Before values, so d = After - Before is negative. Thus H0: mu_d = 0 vs. Ha: mu_d < 0.',
      'With d = After - Before, mu_d > 0 would test whether the supplement raises blood pressure rather than lowers it.',
      'Hypotheses describe the unknown population mean difference mu_d, never the sample statistic d-bar, which is already known once the data are collected and so cannot be tested.',
      'Because measurements come from the same 20 patients before and after, observations are paired (not two independent samples), and "lowers" specifies a one-sided alternative.',
    ],
  },
  {
    topicId: '4.4',
    slice: 'transfer',
    practiceId: '4.E',
    cognitiveProcess: 'select',
    prompt: 'An auditor takes an SRS of 40 invoices from 5,000 invoices to test whether the mean invoice amount differs from $250. The histogram is moderately skewed right with no extreme outliers. Why can a one-sample t-test proceed?',
    choices: [
      'Because n = 40 >= 30 satisfies the Central Limit Theorem for x-bar, and 40 <= 10% of 5,000',
      'Because moderate skewness automatically disappears whenever n exceeds 15',
      'Because 5,000 invoices is small enough that no sampling variability exists',
      'Because t-tests check np >= 10 and n(1 - p) >= 10 rather than sample size 30',
    ],
    answerIndex: 0,
    rationale: 'Random sampling is given, 40 <= 0.10(5,000) = 500 satisfies the 10% condition for independence, and n = 40 >= 30 lets the Central Limit Theorem ensure x-bar is approximately Normal.',
    choiceRationales: [
      'Best answer. Random sampling is given, 40 <= 0.10(5,000) = 500 satisfies the 10% condition for independence, and n = 40 >= 30 lets the Central Limit Theorem ensure x-bar is approximately Normal.',
      'Sample data skewness does not disappear at n > 15; rather, the sampling distribution of x-bar becomes approximately Normal for n >= 30 by the CLT.',
      'Any sample of 40 from 5,000 invoices would vary from one sample to the next, so sampling variability exists; population size matters here only for the 10% condition on independence.',
      'The Large Counts checks np >= 10 and n(1 - p) >= 10 apply to inference about proportions; for a mean, the Normality condition is met by a large sample or a roughly symmetric distribution.',
    ],
    mathCheck: () => {
      if (!(40 >= 30 && 40 <= 0.10 * 5000)) throw new Error('U4-4.4c conditions check');
    },
  },

  // Topic 4.5 (3 items: 1 depth, 2 transfer)
  {
    topicId: '4.5',
    slice: 'depth',
    practiceId: '4.F',
    cognitiveProcess: 'calculate',
    prompt: 'A manufacturer tests H0: mu = 100 hours vs. Ha: mu < 100 hours for LED bulb lifespan. An SRS of n = 36 bulbs yields x-bar = 97.5 hours and s = 6.0 hours. What are the test statistic t and degrees of freedom?',
    choices: [
      't = -0.42 with df = 35, omitting the square root of n = 36 in the SE',
      't = -2.50 with df = 36, using sample size n instead of n - 1 for df',
      't = 2.50 with df = 35, reversing the sign of (x-bar - mu0)',
      't = -2.50 with df = 35, computed as (97.5 - 100) / (6.0 / sqrt(36))',
    ],
    answerIndex: 3,
    rationale: 'The standard error is SE = s / sqrt(n) = 6.0 / 6 = 1.0 hour, giving t = (97.5 - 100) / 1.0 = -2.50 with df = n - 1 = 36 - 1 = 35.',
    choiceRationales: [
      '-0.42 = (97.5 - 100) / 6.0 divides by s, the spread of individual bulbs; the test statistic for a mean needs the standard error of x-bar, which divides s by sqrt(36) = 6.',
      'Degrees of freedom for a one-sample t procedure are n - 1, not n, because one degree of freedom is used up when s is computed around the sample mean; df = 36 picks the wrong t-distribution.',
      'Because x-bar = 97.5 is below mu0 = 100, the test statistic (x-bar - mu0) / SE must be negative (-2.50).',
      'Best answer. SE = s / sqrt(n) = 6.0 / 6 = 1.0 hour. Thus t = (97.5 - 100) / 1.0 = -2.50 with df = n - 1 = 36 - 1 = 35.',
    ],
    mathCheck: () => {
      const se = 6.0 / Math.sqrt(36);
      const t = (97.5 - 100) / se;
      const df = 36 - 1;
      if (Math.abs(se - 1.0) > 1e-12 || Math.abs(t - (-2.5)) > 1e-12 || df !== 35) {
        throw new Error('U4-4.5a 1-sample t stat mismatch');
      }
    },
  },
  {
    topicId: '4.5',
    slice: 'transfer',
    practiceId: '4.G',
    cognitiveProcess: 'calculate',
    prompt: 'In a matched-pairs study of n = 9 athletes testing a new warm-up, the differences in sprint time (New - Old) have d-bar = -0.30 s and s_d = 0.45 s. What is the test statistic for H0: mu_d = 0 vs. Ha: mu_d < 0?',
    choices: [
      't = -2.00 with df = 8, computed as (-0.30 - 0) / (0.45 / sqrt(9))',
      't = -2.00 with df = 16, treating the 9 paired athletes as 18 independent runs',
      't = -0.67 with df = 8, dividing -0.30 by s_d = 0.45 without sqrt(9)',
      't = -6.00 with df = 8, dividing s_d by n = 9 instead of sqrt(9) = 3',
    ],
    answerIndex: 0,
    rationale: 'For the 9 paired differences, SE = 0.45 / sqrt(9) = 0.45 / 3 = 0.15 s, giving t = (-0.30 - 0) / 0.15 = -2.00 with df = n - 1 = 8.',
    choiceRationales: [
      'Best answer. SE = 0.45 / sqrt(9) = 0.45 / 3 = 0.15 s, giving t = (-0.30 - 0) / 0.15 = -2.00 with df = n - 1 = 8.',
      'A matched-pairs test analyzes one list of 9 differences, so df = 9 - 1 = 8; treating the runs as 18 independent observations ignores that each athlete serves as their own control.',
      '-0.67 = -0.30 / 0.45 divides by the SD of individual differences; the test statistic needs the standard error of d-bar, which divides s_d by sqrt(9) = 3.',
      '-6.00 uses 0.45 / 9 = 0.05 as the standard error, which overstates the evidence; the standard error of a mean difference divides s_d by the square root of n, not by n.',
    ],
    mathCheck: () => {
      const se = 0.45 / Math.sqrt(9);
      const t = -0.30 / se;
      if (Math.abs(se - 0.15) > 1e-12 || Math.abs(t - (-2.0)) > 1e-12) throw new Error('U4-4.5b paired t stat mismatch');
    },
  },
  {
    topicId: '4.5',
    slice: 'transfer',
    practiceId: '4.G',
    cognitiveProcess: 'connect',
    prompt: 'A two-sided one-sample t-test of H0: mu = 50 vs. Ha: mu != 50 yields p-value = 0.032. What must be true about the 95% and 99% t confidence intervals constructed from the same sample?',
    choices: [
      'Both the 95% and 99% intervals exclude 50 because p-value < 0.05',
      'The 95% interval excludes 50, while the 99% interval contains 50',
      'The 95% interval contains 50, while the 99% interval excludes 50',
      'Both the 95% and 99% intervals contain 50 because p-value > 0.01',
    ],
    answerIndex: 1,
    rationale: 'Because 0.01 < 0.032 < 0.05, a two-sided test rejects H0: mu = 50 at alpha = 0.05 (so 50 lies outside the 95% CI) but fails to reject at alpha = 0.01 (so 50 lies inside the 99% CI).',
    choiceRationales: [
      'At alpha = 0.01, p-value = 0.032 > 0.01 fails to reject H0, meaning 50 must lie inside the 99% confidence interval.',
      'Best answer. Because 0.01 < 0.032 < 0.05, a two-sided test rejects H0: mu = 50 at alpha = 0.05 (so 50 lies outside the 95% CI) but fails to reject at alpha = 0.01 (so 50 lies inside the 99% CI).',
      'A 99% confidence interval is strictly wider than a 95% interval from the same sample, so it is impossible for 50 to be inside the 95% CI yet outside the 99% CI.',
      'Because p-value = 0.032 < 0.05, H0 is rejected at alpha = 0.05, so 50 cannot lie inside the 95% confidence interval.',
    ],
  },

  // Topic 4.6 (3 items: 2 depth, 1 transfer)
  {
    topicId: '4.6',
    slice: 'depth',
    practiceId: '3.D',
    cognitiveProcess: 'calculate',
    prompt: 'Independent random samples are drawn from two large populations: Population 1 has sigma1 = 12 (n1 = 16) and Population 2 has sigma2 = 20 (n2 = 25). What is the standard deviation of x-bar1 - x-bar2?',
    choices: [
      '1.0, subtracting the smaller sampling SD 3 from the larger sampling SD 4',
      '7.0, adding the two individual sampling SDs 3 and 4 directly together',
      '5.0, computed as sqrt(12^2 / 16 + 20^2 / 25) = sqrt(9 + 16)',
      '25.0, summing the two sampling variances 9 + 16 without taking the root',
    ],
    answerIndex: 2,
    rationale: 'For independent samples, variances of x-bar1 and x-bar2 add: SD(x-bar1 - x-bar2) = sqrt(144/16 + 400/25) = sqrt(9 + 16) = sqrt(25) = 5.0.',
    choiceRationales: [
      'Sampling variances add even when taking the difference of two independent sample means; they never subtract.',
      'Standard deviations do not add directly (3 + 4 = 7); you must add variances first and then take the square root.',
      'Best answer. For independent samples, variances of x-bar1 and x-bar2 add: SD(x-bar1 - x-bar2) = sqrt(144/16 + 400/25) = sqrt(9 + 16) = sqrt(25) = 5.0.',
      '25.0 is the variance of x-bar1 - x-bar2; taking the square root yields the standard deviation of 5.0.',
    ],
    mathCheck: () => {
      const v = (12 * 12) / 16 + (20 * 20) / 25;
      const sd = Math.sqrt(v);
      if (v !== 25 || sd !== 5) throw new Error('U4-4.6a sd diff xbar mismatch');
    },
  },
  {
    topicId: '4.6',
    slice: 'depth',
    practiceId: '3.D',
    cognitiveProcess: 'verify',
    prompt: 'Independent random samples of n1 = 35 and n2 = 12 are drawn from two skewed populations to examine x-bar1 - x-bar2. Sample 2 shows strong left skewness. Is the sampling distribution of x-bar1 - x-bar2 approximately Normal?',
    choices: [
      'Yes, because the combined sample size n1 + n2 = 47 exceeds 30',
      'No, because BOTH groups must satisfy the Normal/Large Sample condition, and n2 = 12 fails',
      'Yes, because n1 = 35 >= 30 guarantees normality for the difference automatically',
      'No, because two-sample procedures require equal sample sizes n1 = n2',
    ],
    answerIndex: 1,
    rationale: 'For x-bar1 - x-bar2 to be approximately Normal, each sample individually must either come from a Normal population or have n >= 30 (or show no strong skew/outliers). Sample 2 has n2 = 12 with strong skewness, so the condition fails.',
    choiceRationales: [
      'The Large Sample condition requires n1 >= 30 and n2 >= 30 separately, not merely a combined sum n1 + n2 >= 30.',
      'Best answer. For x-bar1 - x-bar2 to be approximately Normal, each sample individually must either come from a Normal population or have n >= 30 (or show no strong skew/outliers). Sample 2 has n2 = 12 with strong skewness, so the condition fails.',
      'Having x-bar1 approximately Normal does not cancel out skewness in x-bar2 when n2 = 12 is small and strongly skewed.',
      'Two-sample t-procedures do not require equal sample sizes; the problem here is small n2 combined with strong skewness.',
    ],
  },
  {
    topicId: '4.6',
    slice: 'transfer',
    practiceId: '3.D',
    cognitiveProcess: 'calculate',
    prompt: 'Two independent populations have means mu1 = 52, mu2 = 48 and identical standard deviations sigma = 10. For independent SRSs of n1 = 25 and n2 = 25, what is the probability that x-bar1 - x-bar2 is negative (assuming Normal populations)?',
    choices: [
      '0.0786, using z = (0 - 4) / sqrt(100/25 + 100/25) = -1.414',
      '0.0228, using only one sample\'s SD = 2 to get z = -2.00',
      '0.1587, adding the two SDs (2 + 2 = 4) to get z = -1.00',
      '0.9214, reporting the probability that x-bar1 exceeds x-bar2 instead',
    ],
    answerIndex: 0,
    rationale: 'Mean of x-bar1 - x-bar2 is 52 - 48 = 4, and SD = sqrt(100/25 + 100/25) = sqrt(8) = 2.8284. Thus z = (0 - 4) / 2.8284 = -1.4142, and P(Z < -1.4142) = 0.0786.',
    choiceRationales: [
      'Best answer. Mean of x-bar1 - x-bar2 is 52 - 48 = 4, and SD = sqrt(100/25 + 100/25) = sqrt(8) = 2.8284. Thus z = (0 - 4) / 2.8284 = -1.4142, and P(Z < -1.4142) = 0.0786.',
      '0.0228 uses SD = 2 from a single sample mean instead of sqrt(2^2 + 2^2) = 2.8284 for the difference of two independent sample means.',
      '0.1587 adds the two standard deviations (2 + 2 = 4) instead of adding variances (4 + 4 = 8) before taking the square root.',
      '0.9214 is P(x-bar1 - x-bar2 > 0), the complement of the probability that the difference is negative.',
    ],
    mathCheck: () => {
      const sd = Math.sqrt(100 / 25 + 100 / 25);
      const z = (0 - 4) / sd;
      const p = normCdf(z);
      if (Math.abs(sd - Math.sqrt(8)) > 1e-12 || Math.abs(z - (-Math.SQRT2)) > 1e-12 || Math.abs(p - 0.07865) > 2e-4) {
        throw new Error('U4-4.6c prob diff negative mismatch');
      }
    },
  },

  // Topic 4.7 (3 items: 1 depth, 2 transfer)
  {
    topicId: '4.7',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'calculate',
    prompt: 'Two independent random samples compare battery charge times (min): Brand A has x-bar1 = 64, s1 = 6, n1 = 36; Brand B has x-bar2 = 59, s2 = 8, n2 = 16. Using conservative t* = 2.131 (df = 15), what is the 95% confidence interval for mu1 - mu2?',
    choices: [
      '(0.23, 9.77) min, computed as (64 - 59) +/- 2.131 * sqrt(36/36 + 64/16)',
      '(-1.39, 11.39) min, adding the two individual SEs (1 + 2 = 3) before multiplying',
      '(2.87, 7.13) min, using only Brand A\'s standard error of 1.0 min',
      '(1.31, 8.69) min, subtracting the smaller variance 1 from the larger variance 4',
    ],
    answerIndex: 0,
    rationale: 'Point estimate is 64 - 59 = 5.0 min. SE = sqrt(6^2/36 + 8^2/16) = sqrt(1 + 4) = sqrt(5) = 2.2361 min. Margin of error is 2.131 * 2.2361 = 4.765 min, giving 5.0 +/- 4.77 = (0.23, 9.77) min.',
    choiceRationales: [
      'Best answer. Point estimate is 64 - 59 = 5.0 min. SE = sqrt(6^2/36 + 8^2/16) = sqrt(1 + 4) = sqrt(5) = 2.2361 min. Margin of error is 2.131 * 2.2361 = 4.765 min, giving 5.0 +/- 4.77 = (0.23, 9.77) min.',
      '(-1.39, 11.39) uses SE = 1 + 2 = 3 instead of sqrt(1^2 + 2^2) = 2.236, which overstates the margin of error.',
      '(2.87, 7.13) uses Brand A\'s standard error of 1.0 alone and leaves out Brand B\'s sampling variability; both sample means are uncertain, so both variances belong under the square root.',
      '(1.31, 8.69) uses SE = sqrt(4 - 1) = 1.732, so the margin is 2.131 * 1.732 = 3.69; variances of independent sample means add, giving SE = sqrt(1 + 4) = 2.236.',
    ],
    mathCheck: () => {
      const se = Math.sqrt(36 / 36 + 64 / 16);
      const me = 2.131 * se;
      const lo = 5 - me, hi = 5 + me;
      if (Math.abs(se - Math.sqrt(5)) > 1e-12 || Math.abs(lo - 0.2349) > 0.01 || Math.abs(hi - 9.7651) > 0.01) {
        throw new Error('U4-4.7a 2-sample t CI mismatch');
      }
      const meSub = 2.131 * Math.sqrt(4 - 1), meAdd = 2.131 * 3, meA = 2.131 * 1;
      if (Math.abs(5 - meSub - 1.31) > 0.005 || Math.abs(5 + meSub - 8.69) > 0.005 || Math.abs(5 - meAdd + 1.39) > 0.005 || Math.abs(5 - meA - 2.87) > 0.005) {
        throw new Error('U4-4.7a distractor mismatch');
      }
    },
  },
  {
    topicId: '4.7',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'explain',
    prompt: 'When computing a two-sample t confidence interval by hand without technology, why is the conservative degrees-of-freedom rule df = min(n1 - 1, n2 - 1) used instead of pooling variances?',
    choices: [
      'Pooling variances is mathematically impossible unless both sample means are positive',
      'It avoids assuming equal variances while guaranteeing at least the stated confidence',
      'Conservative df makes the confidence interval strictly narrower than Welch\'s formula',
      'Pooling variances requires using the standard Normal z* table instead of a t-table',
    ],
    answerIndex: 1,
    rationale: 'Unpooled two-sample t-procedures do not require the risky assumption sigma1 = sigma2, and df = min(n1 - 1, n2 - 1) is always <= Welch\'s df, giving a slightly wider interval with at least the stated confidence level.',
    choiceRationales: [
      'Whether variances can be pooled depends on assuming the two population standard deviations are equal; the signs of the sample means play no role in that choice.',
      'Best answer. Unpooled two-sample t-procedures do not require the risky assumption sigma1 = sigma2, and df = min(n1 - 1, n2 - 1) is always <= Welch\'s df, giving a slightly wider interval with at least the stated confidence level.',
      'Because min(n1 - 1, n2 - 1) is smaller than Welch\'s df, t* is larger and the conservative interval is wider (not narrower) than Welch\'s interval.',
      'Even a pooled two-sample t-procedure still uses a t-distribution (with df = n1 + n2 - 2), not a z-distribution.',
    ],
  },
  {
    topicId: '4.7',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'calculate',
    prompt: 'In an unpooled two-sample t-interval comparing n1 = 19 students in Program A and n2 = 28 students in Program B, what is the conservative degrees of freedom value used when looking up t* in a table?',
    choices: [
      'df = 45, computed by adding (19 - 1) + (28 - 1) for both samples',
      'df = 27, computed from the larger sample size minus one (28 - 1)',
      'df = 19, computed as the smaller sample size without subtracting one',
      'df = 18, computed as the smaller of n1 - 1 = 18 and n2 - 1 = 27',
    ],
    answerIndex: 3,
    rationale: 'The conservative degrees of freedom for an unpooled two-sample t-procedure is min(n1 - 1, n2 - 1) = min(18, 27) = 18.',
    choiceRationales: [
      'df = n1 + n2 - 2 = 45 applies only to a pooled two-sample t-procedure assuming equal population variances.',
      'Using the larger group\'s df = 27 gives a smaller critical value t* and a narrower interval than the conservative rule allows, so the stated confidence level is no longer guaranteed.',
      'Degrees of freedom for a sample are its size minus one, because one is used up in computing the sample mean; using n1 = 19 directly skips that subtraction and gives a slightly smaller t*.',
      'Best answer. The conservative degrees of freedom for an unpooled two-sample t-procedure is min(n1 - 1, n2 - 1) = min(18, 27) = 18.',
    ],
    mathCheck: () => {
      const df = Math.min(19 - 1, 28 - 1);
      if (df !== 18) throw new Error('U4-4.7c conservative df mismatch');
    },
  },

  // Topic 4.8 (3 items: 1 depth, 2 transfer)
  {
    topicId: '4.8',
    slice: 'depth',
    practiceId: '4.G',
    cognitiveProcess: 'interpret',
    prompt: 'An observational study of random samples of commuters produces a 95% confidence interval for mu_train - mu_car of (-12.4, -4.6) minutes for daily commute time. What conclusion is justified?',
    choices: [
      'Switching any driver to the train will cause their commute to drop by 4.6 to 12.4 minutes',
      'We are 95% confident the true mean train commute is 4.6 to 12.4 minutes shorter than the true mean car commute',
      'Because both endpoints are negative, the study cannot determine which commute is faster',
      'Between 4.6% and 12.4% of train commuters arrive faster than the average car commuter',
    ],
    answerIndex: 1,
    rationale: 'Because the interval for mu_train - mu_car is entirely negative (-12.4, -4.6) and comes from random samples (not random assignment), we estimate mu_train is 4.6 to 12.4 minutes lower than mu_car without claiming causation.',
    choiceRationales: [
      'Because commuters were observed rather than randomly assigned to train vs. car, confounding factors (like home location) prevent making a causal claim about switching.',
      'Best answer. Because the interval for mu_train - mu_car is entirely negative (-12.4, -4.6) and comes from random samples (not random assignment), we estimate mu_train is 4.6 to 12.4 minutes lower than mu_car without claiming causation.',
      'Entirely negative endpoints clearly indicate mu_train < mu_car, showing convincing evidence that mean train commute time is shorter.',
      'The endpoints -12.4 and -4.6 are measured in minutes of difference between means, not percentages of commuters.',
    ],
  },
  {
    topicId: '4.8',
    slice: 'transfer',
    practiceId: '4.F',
    cognitiveProcess: 'interpret',
    prompt: 'A randomized experiment compares mean test scores under Strategy 1 vs. Strategy 2 and yields a 95% confidence interval for mu1 - mu2 of (-2.3, 6.9) points. Which statement is most appropriate?',
    choices: [
      'Strategy 1 is convincingly better because the interval extends much further above 0',
      'The interval proves that the true mean difference mu1 - mu2 is exactly zero',
      'Zero is a plausible difference, so there is not convincing evidence that the strategies differ in mean score',
      'Because participants were randomly assigned, a confidence interval for mu1 - mu2 is invalid',
    ],
    answerIndex: 2,
    rationale: 'Because 0 lies inside (-2.3, 6.9), no difference (mu1 = mu2) remains plausible at the 95% confidence level, so there is not convincing evidence of a difference in mean scores.',
    choiceRationales: [
      'Even though the point estimate is +2.3 and the interval leans positive, values down to -2.3 (including 0) remain plausible at 95% confidence.',
      'Containing 0 means 0 is one plausible value among many (from -2.3 to 6.9), not that mu1 - mu2 is proven equal to 0.',
      'Best answer. Because 0 lies inside (-2.3, 6.9), no difference (mu1 = mu2) remains plausible at the 95% confidence level, so there is not convincing evidence of a difference in mean scores.',
      'Random assignment is what makes a two-sample comparison of treatment means appropriate; a confidence interval for mu1 - mu2 is a standard and valid summary of a randomized experiment.',
    ],
  },
  {
    topicId: '4.8',
    slice: 'transfer',
    practiceId: '4.F',
    cognitiveProcess: 'justify',
    prompt: 'A hospital compares two pain protocols in a randomized experiment and obtains a 90% confidence interval for mu_A - mu_B of (0.8, 3.4) pain-scale points. If a colleague claims Protocol A reduces pain by at least 4 points more than Protocol B, what does the interval show?',
    choices: [
      'The colleague\'s claim is contradicted because every plausible value in (0.8, 3.4) is below 4',
      'The colleague\'s claim is supported because the entire interval lies strictly above 0',
      'The colleague\'s claim cannot be judged because confidence intervals only test zero',
      'The colleague\'s claim is supported because 3.4 rounds up to 4 on a pain scale',
    ],
    answerIndex: 0,
    rationale: 'Every plausible value for mu_A - mu_B at the 90% confidence level lies between 0.8 and 3.4 points; because 4 lies entirely above the interval, the data do not support a difference of at least 4 points.',
    choiceRationales: [
      'Best answer. Every plausible value for mu_A - mu_B at the 90% confidence level lies between 0.8 and 3.4 points; because 4 lies entirely above the interval, the data do not support a difference of at least 4 points.',
      'Lying above 0 supports mu_A - mu_B > 0, not the much stronger claim that the difference is at least 4 points.',
      'A confidence interval lets you judge any claimed value, not only 0: a claimed difference is plausible if it falls inside the interval, so a value of 4 can be compared with (0.8, 3.4).',
      'Rounding 3.4 up to 4 is mathematically invalid and contradicts the interval\'s upper bound of 3.4 points.',
    ],
  },

  // Topic 4.9 (2 items: 1 depth, 1 transfer)
  {
    topicId: '4.9',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'select',
    prompt: 'To compare two keyboard layouts, 24 volunteers are split into 12 pairs matched by prior typing speed; within each pair, one person is randomly assigned Layout X and the other Layout Y. Which significance test matches this design?',
    choices: [
      'Two-sample t-test for mu_X - mu_Y, because 24 different people typed',
      'Chi-square test for homogeneity, because two keyboard categories exist',
      'Matched-pairs t-test for mu_diff, analyzing the 12 within-pair score differences',
      'One-proportion z-test, counting how many pairs typed faster on Layout X',
    ],
    answerIndex: 2,
    rationale: 'Matching subjects into pairs by baseline typing speed links the observations within each pair; analyzing the 12 within-pair differences with a matched-pairs t-test accounts for pairing and removes baseline speed variation.',
    choiceRationales: [
      'Because individuals are deliberately paired by baseline typing speed, the two groups are dependent rather than two independent random samples.',
      'Typing speed is a quantitative response, while chi-square tests compare counts of categorical outcomes; having two layouts as groups does not make the measured speeds categorical.',
      'Best answer. Matching subjects into pairs by baseline typing speed links the observations within each pair; analyzing the 12 within-pair differences with a matched-pairs t-test accounts for pairing and removes baseline speed variation.',
      'Reducing quantitative typing speeds to binary win/loss counts discards magnitude information that a matched-pairs t-test uses.',
    ],
  },
  {
    topicId: '4.9',
    slice: 'transfer',
    practiceId: '4.E',
    cognitiveProcess: 'verify',
    prompt: 'In a randomized experiment, 50 volunteers are randomly assigned into 25 receiving Fertilizer A and 25 receiving Fertilizer B. Should the 10% condition be checked before running a two-sample t-test?',
    choices: [
      'Yes, because 25 volunteers must be less than 10% of all 50 volunteers',
      'No, because random assignment does not sample without replacement from a population',
      'Yes, because every t-test requires verifying n <= 10% of the sample size',
      'No, because the 10% condition only applies to proportion tests and never to means',
    ],
    answerIndex: 1,
    rationale: 'The 10% condition adjusts for sampling without replacement from a finite population; in a randomized experiment with volunteers assigned to treatments, independence relies on random assignment and non-interference among experimental units, not the 10% condition.',
    choiceRationales: [
      '25 out of 50 volunteers is 50%, which is completely normal in a randomized experiment; the 10% rule is for sampling from a larger population, not splitting volunteers into arms.',
      'Best answer. The 10% condition adjusts for sampling without replacement from a finite population; in a randomized experiment with volunteers assigned to treatments, independence relies on random assignment and non-interference among experimental units, not the 10% condition.',
      'You never check n <= 10% of the sample size itself (a sample is always 100% of itself); the 10% rule compares sample size n to population size N when sampling without replacement.',
      'When randomly sampling without replacement from a finite population for a mean, the 10% condition does apply; it is omitted here specifically because this is a randomized experiment, not a sample survey.',
    ],
  },

  // Topic 4.10 (3 items: 1 depth, 2 transfer)
  {
    topicId: '4.10',
    slice: 'depth',
    practiceId: '4.G',
    cognitiveProcess: 'calculate',
    prompt: 'To test H0: mu1 - mu2 = 0 vs. Ha: mu1 - mu2 > 0, independent samples give x-bar1 = 82, s1 = 9, n1 = 9 and x-bar2 = 74, s2 = 16, n2 = 16. What is the two-sample t-test statistic?',
    choices: [
      't = 1.60, computed as (82 - 74) / sqrt(81/9 + 256/16) = 8 / 5',
      't = 1.14, adding the two individual SEs (3 + 4 = 7) in the denominator',
      't = 0.32, forgetting the square root on the sum of variances (9 + 16 = 25)',
      't = 2.67, dividing 8 by the first group\'s standard error of 3 alone',
    ],
    answerIndex: 0,
    rationale: 'SE = sqrt(s1^2/n1 + s2^2/n2) = sqrt(81/9 + 256/16) = sqrt(9 + 16) = sqrt(25) = 5.0. Thus t = (82 - 74 - 0) / 5.0 = 8 / 5 = 1.60.',
    choiceRationales: [
      'Best answer. SE = sqrt(s1^2/n1 + s2^2/n2) = sqrt(81/9 + 256/16) = sqrt(9 + 16) = sqrt(25) = 5.0. Thus t = (82 - 74 - 0) / 5.0 = 8 / 5 = 1.60.',
      '1.14 = 8 / 7 adds the two standard errors (3 + 4) directly instead of combining variances under a square root.',
      '0.32 = 8 / 25 divides by the sum of the variances of the two sample means, 9 + 16 = 25; the standard error is the square root of that sum, so the denominator should be 5.',
      '2.67 = 8 / 3 uses only Group 1\'s standard error and ignores Group 2\'s sampling variability; both samples contribute variance to the difference, so their variances must be combined.',
    ],
    mathCheck: () => {
      const se = Math.sqrt(81 / 9 + 256 / 16);
      const t = (82 - 74) / se;
      if (Math.abs(se - 5) > 1e-12 || Math.abs(t - 1.6) > 1e-12) throw new Error('U4-4.10a 2-sample t stat mismatch');
    },
  },
  {
    topicId: '4.10',
    slice: 'transfer',
    practiceId: '4.F',
    cognitiveProcess: 'interpret',
    prompt: 'A randomized experiment compares mean plant growth under Lamp A vs. Lamp B using H0: mu_A - mu_B = 0 vs. Ha: mu_A - mu_B != 0, obtaining x-bar_A - x-bar_B = 3.2 cm and p-value = 0.041. Which interpretation of 0.041 is accurate?',
    choices: [
      'There is a 4.1% probability that Lamp A and Lamp B produce identical true mean plant growth',
      'If true means are equal, random assignment yields a gap >= 3.2 cm either way 4.1% of the time',
      'Lamp A causes 4.1% more average plant growth than Lamp B across all greenhouse plant species',
      'Only 4.1% of plants grown under Lamp B grew taller than the average plant grown under Lamp A',
    ],
    answerIndex: 1,
    rationale: 'Under a two-sided test assuming H0: mu_A - mu_B = 0 is true, the p-value 0.041 is the probability of observing a difference in sample means at least as extreme as 3.2 cm in either direction by chance alone.',
    choiceRationales: [
      'A p-value never gives the probability that H0 itself is true; it assumes H0 is true and measures how unusual the observed statistic is.',
      'Best answer. Under a two-sided test assuming H0: mu_A - mu_B = 0 is true, the p-value 0.041 is the probability of observing a difference in sample means at least as extreme as 3.2 cm in either direction by chance alone.',
      '0.041 is a tail probability, not a percentage size of the treatment effect (which was observed as 3.2 cm).',
      'The p-value describes the sampling distribution of x-bar_A - x-bar_B under H0, not the proportion of individual plants exceeding another group\'s mean.',
    ],
  },
  {
    topicId: '4.10',
    slice: 'transfer',
    practiceId: '4.G',
    cognitiveProcess: 'justify',
    prompt: 'A two-sample t-test comparing mean reaction times of two software interfaces in a randomized trial yields p-value = 0.008 at alpha = 0.01, so the team rejects H0. Which error could the team possibly have committed?',
    choices: [
      'A Type II error, because they failed to detect a real speed difference',
      'Both a Type I and a Type II error simultaneously on the same test',
      'Neither error, because p-value = 0.008 proves the null hypothesis is false',
      'A Type I error, because rejecting H0 risks claiming a difference when mu1 = mu2',
    ],
    answerIndex: 3,
    rationale: 'Whenever a test rejects H0, the only possible decision error is a Type I error (rejecting a true null hypothesis). A Type II error can only occur when failing to reject H0.',
    choiceRationales: [
      'A Type II error means failing to reject a false H0, but this team did reject H0; once a test rejects, missing a real difference is no longer a possible mistake for that decision.',
      'For any single test decision, only one error type is possible: rejecting H0 risks Type I, while failing to reject risks Type II.',
      'Even a small p-value like 0.008 provides strong evidence rather than mathematical proof; a rare chance outcome under a true H0 remains possible.',
      'Best answer. Whenever a test rejects H0, the only possible decision error is a Type I error (rejecting a true null hypothesis). A Type II error can only occur when failing to reject H0.',
    ],
  },
];

module.exports = { UNIT4_ITEMS };
