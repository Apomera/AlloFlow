'use strict';

// Wave 7 additive deepening for AP Statistics Units 1, 2, and 3 (+48 original items: 16 per unit, 8 depth + 8 transfer each)
// Every numeric item includes a programmatic mathCheck() verified in Node during build AND QA.

function assertClose(actual, expected, tol = 1e-3, label = '') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`Math check failed${label ? ' (' + label + ')' : ''}: expected ${expected}, got ${actual}`);
  }
}

function comb(n, k) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= Math.min(k, n - k); i += 1) {
    r = (r * (n - i + 1)) / i;
  }
  return r;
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

const WAVE7_UNIT1_ITEMS = [
  // 1.1 depth
  {
    topicId: '1.1',
    slice: 'depth',
    practiceId: '1.A',
    cognitiveProcess: 'Identify the population and variable scope of an observational study',
    prompt: 'A municipal transit authority records the daily ridership delay in minutes for 40 randomly selected express bus routes during October to estimate average system-wide express delay. Which statement accurately identifies the individuals and the population?',
    choices: [
      'Individuals are the 40 routes; the population is all express routes.',
      'Individuals are October commuters; the population is all city residents.',
      'Individuals are daily delay times; the population is October weekdays.',
      'Individuals are bus drivers; the population is the 40 sampled routes.',
    ],
    answerIndex: 0,
    rationale: 'In statistical studies, individuals are the objects described by data—here each express bus route—while the population is the complete set of all express bus routes in the transit system to which the authority wishes to generalize.',
    choiceRationales: [
      'Best answer. Each sampled express bus route is an individual observational unit, and all express routes form the target population.',
      'Commuters and city residents are not the measurement units recorded by the transit authority in this route-level dataset.',
      'Daily delay times are the quantitative variable measured on each route rather than the individuals being studied.',
      'The 40 sampled routes constitute the sample rather than the population, and drivers are not the observational units.',
    ],
  },
  // 1.2 depth
  {
    topicId: '1.2',
    slice: 'depth',
    practiceId: '2.A',
    cognitiveProcess: 'Distinguish discrete quantitative, continuous quantitative, and categorical variables',
    prompt: 'A hospital intake record logs a patient room number (such as 412), systolic blood pressure in mmHg, and count of prior ER visits this year. How should these three variables be classified in order?',
    choices: [
      'Categorical, continuous quantitative, and discrete quantitative.',
      'Discrete quantitative, continuous quantitative, and categorical.',
      'Categorical, discrete quantitative, and continuous quantitative.',
      'Continuous quantitative, categorical, and discrete quantitative.',
    ],
    answerIndex: 0,
    rationale: 'Room numbers serve purely as location labels where arithmetic averages are meaningless, making them categorical; systolic blood pressure is measured on a continuous scale; and the count of prior ER visits takes isolated whole-number values, making it discrete quantitative.',
    choiceRationales: [
      'Best answer. Room numbers are categorical identifiers, blood pressure is continuous quantitative, and ER visit counts are discrete quantitative.',
      'Room numbers cannot be meaningfully averaged or subtracted, so they are categorical labels rather than discrete quantitative measurements.',
      'Blood pressure is measured on a continuum rather than counted in whole units, whereas ER visit counts are discrete rather than continuous.',
      'Room numbers do not represent continuous numerical magnitude, and blood pressure is quantitative rather than categorical.',
    ],
  },
  // 1.3 depth (mathCheck #1)
  {
    topicId: '1.3',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'Compute relative frequency and count from a categorical frequency table',
    prompt: 'A university dining survey classifies 640 student responses by primary meal plan: Unlimited (224), Flex-14 (192), Commuter-8 (144), and Off-Campus (80). What percentage of surveyed students selected either Flex-14 or Commuter-8?',
    choices: [
      '52.5 percent of the surveyed students.',
      '47.5 percent of the surveyed students.',
      '30.0 percent of the surveyed students.',
      '65.0 percent of the surveyed students.',
    ],
    answerIndex: 0,
    rationale: 'Combining the Flex-14 and Commuter-8 frequencies gives 192 + 144 = 336 students out of 640 total respondents. Dividing 336 by 640 yields 0.525, or 52.5 percent of the surveyed students.',
    choiceRationales: [
      'Best answer. Adding 192 and 144 yields 336 students, and 336 / 640 = 0.525, which equals 52.5 percent.',
      '47.5 percent is the complement representing students who chose Unlimited or Off-Campus (304 / 640), not Flex-14 or Commuter-8.',
      '30.0 percent reflects only the Flex-14 category (192 / 640) and omits the 144 students on the Commuter-8 plan.',
      '65.0 percent overcounts by combining Unlimited and Flex-14 (416 / 640) instead of Flex-14 and Commuter-8.',
    ],
    mathCheck: () => {
      const total = 224 + 192 + 144 + 80;
      assertClose(total, 640, 1e-9, 'u1-1.3 total');
      assertClose(((192 + 144) / total) * 100, 52.5, 1e-6, 'u1-1.3 pct');
    },
  },
  // 1.4 transfer
  {
    topicId: '1.4',
    slice: 'transfer',
    practiceId: '2.B',
    cognitiveProcess: 'Identify misleading area distortion in categorical graphics',
    prompt: 'A software firm reports that active subscriptions doubled from 10,000 to 20,000 and illustrates this with two square icons whose side lengths double from 1 inch to 2 inches. Why is this pictogram statistically misleading?',
    choices: [
      'Doubling side length quadruples area, exaggerating a 2x gain as 4x.',
      'Square icons cannot display categorical counts without a vertical axis.',
      'Doubling side length halves relative frequency across the two years.',
      'Bar widths must always increase proportionally with category totals.',
    ],
    answerIndex: 0,
    rationale: 'Human visual perception compares two-dimensional area in pictograms. When both height and width double, the area increases by a factor of 2^2 = 4, visually misrepresenting a 2-fold growth as a 4-fold increase.',
    choiceRationales: [
      'Best answer. Scaling both dimensions by 2 multiplies area by 4, violating the area principle for fair graphical display.',
      'A missing vertical axis is secondary; the core quantitative distortion comes from scaling area quadratically rather than linearly.',
      'Doubling the square side length enlarges the visual area rather than reducing any relative frequency value.',
      'In valid bar charts, bar widths stay constant so bar height and area remain directly proportional to frequency.',
    ],
  },
  // 1.5 depth
  {
    topicId: '1.5',
    slice: 'depth',
    practiceId: '2.B',
    cognitiveProcess: 'Evaluate information retained across histograms, stemplots, and dotplots',
    prompt: 'An environmental lab records nitrate levels for 28 creek samples and wants a display that shows distribution shape while preserving every exact two-digit measurement. Which graph best satisfies both criteria?',
    choices: [
      'A stemplot with split stems displaying each observed value.',
      'A histogram with five equal-width class intervals.',
      'A horizontal boxplot showing the five-number summary.',
      'A pie chart grouping nitrate readings into four ranges.',
    ],
    answerIndex: 0,
    rationale: 'A stemplot preserves every individual numerical observation while displaying shape, center, spread, and gaps; splitting stems when n = 28 prevents overcrowding and reveals fine structure without binning away raw values.',
    choiceRationales: [
      'Best answer. A stemplot retains every individual data value while showing the shape and spread of a small quantitative dataset.',
      'A histogram groups observations into bins, so exact individual nitrate readings cannot be recovered from the bars.',
      'A boxplot shows only the five-number summary and any outliers, so the 28 exact nitrate readings cannot be read from it, and features such as two separate peaks can be hidden.',
      'Pie charts display parts of a categorical whole rather than the shape and exact values of a quantitative distribution.',
    ],
  },
  // 1.6 depth
  {
    topicId: '1.6',
    slice: 'depth',
    practiceId: '2.A',
    cognitiveProcess: 'Relate distribution skewness to the ordering of mean and median',
    prompt: 'Exam completion times in a 90-minute certification test show a strong left skew because most candidates finish near 78 to 88 minutes while a few submit early around 35 minutes. How do the mean and median compare?',
    choices: [
      'The mean is noticeably smaller than the median due to the left tail.',
      'The mean is noticeably larger than the median due to the right cluster.',
      'The mean and median are equal because 90 minutes bounds every score.',
      'The median is pulled downward more strongly than the mean by low times.',
    ],
    answerIndex: 0,
    rationale: 'In a left-skewed distribution, unusually low observations in the left tail pull the non-resistant arithmetic mean downward relative to the resistant median, leaving mean < median.',
    choiceRationales: [
      'Best answer. Extreme low values pull the non-resistant mean toward the left tail, making the mean smaller than the median.',
      'A right-side peak does not pull the mean above the median when a long lower tail drags the arithmetic average downward.',
      'An upper ceiling of 90 minutes creates left skew rather than symmetry, so the mean and median will not be equal.',
      'The median depends only on middle rank order and resists extreme low values, whereas the mean is pulled by them.',
    ],
  },
  // 1.7 depth (mathCheck #2)
  {
    topicId: '1.7',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'Apply linear transformation rules to mean and standard deviation',
    prompt: 'Daily high temperatures in Celsius at a mountain weather station have mean 15.0 C and standard deviation 4.0 C. When converted to Fahrenheit using F = 1.8C + 32, what are the transformed mean and standard deviation?',
    choices: [
      'Mean 59.0 F and standard deviation 7.2 F.',
      'Mean 59.0 F and standard deviation 39.2 F.',
      'Mean 47.0 F and standard deviation 7.2 F.',
      'Mean 59.0 F and standard deviation 4.0 F.',
    ],
    answerIndex: 0,
    rationale: 'Under a linear rescaling Y = a + bX, the mean shifts and scales as mu_Y = 1.8(15.0) + 32 = 59.0 F, while spread measures only scale by |b| and ignore additive constants: sigma_Y = 1.8(4.0) = 7.2 F.',
    choiceRationales: [
      'Best answer. Adding 32 shifts the mean to 1.8(15) + 32 = 59.0 F, while standard deviation scales only by 1.8 to 7.2 F.',
      'Adding 32 to the standard deviation is invalid because shifting every temperature up by a constant does not change spread.',
      '47.0 F adds 32 to 15 without first multiplying by 1.8; a linear conversion applies both the scale factor and the shift to the mean, so the multiplication cannot be skipped.',
      'Leaving the standard deviation at 4.0 F ignores that multiplying every observation by 1.8 stretches distances from the mean by 1.8.',
    ],
    mathCheck: () => {
      assertClose(1.8 * 15 + 32, 59.0, 1e-9, 'u1-1.7 mean F');
      assertClose(1.8 * 4.0, 7.2, 1e-9, 'u1-1.7 sd F');
    },
  },
  // 1.7 transfer (mathCheck #3)
  {
    topicId: '1.7',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'Compute pooled weighted mean across unequal subgroups',
    prompt: 'Section A of an introductory biology course has 20 students with a mean exam score of 78, and Section B has 30 students with a mean exam score of 88. What is the combined mean exam score across all 50 students?',
    choices: [
      '84.0 points across all 50 students.',
      '83.0 points across all 50 students.',
      '82.0 points across all 50 students.',
      '85.0 points across all 50 students.',
    ],
    answerIndex: 0,
    rationale: 'The combined mean weights each subgroup mean by its sample size: total points = 20(78) + 30(88) = 1,560 + 2,640 = 4,200, and dividing by 50 total students gives 4,200 / 50 = 84.0 points.',
    choiceRationales: [
      'Best answer. Weighting by class size yields (20*78 + 30*88) / 50 = 4,200 / 50 = 84.0 points.',
      '83.0 is the unweighted average of 78 and 88, which falsely treats the two unequal sections as having equal size.',
      '82.0 reverses the weights by applying 30 to Section A and 20 to Section B: (30*78 + 20*88) / 50 = 82.0.',
      '85.0 gives Section B more weight than its 30 of 50 students; a combined mean weights each section mean by its share of students, 40% for Section A and 60% for Section B.',
    ],
    mathCheck: () => {
      assertClose((20 * 78 + 30 * 88) / 50, 84.0, 1e-9, 'u1-1.7 weighted mean');
    },
  },
  // 1.8 transfer (mathCheck #4)
  {
    topicId: '1.8',
    slice: 'transfer',
    practiceId: '2.C',
    cognitiveProcess: 'Apply the 1.5 x IQR outlier rule to a five-number summary',
    prompt: 'A dataset of apartment monthly rents (in dollars) has five-number summary Min = 920, Q1 = 1,240, Median = 1,410, Q3 = 1,620, and Max = 2,350. Using the 1.5 x IQR rule, what are the lower and upper outlier fences, and is 2,350 an outlier?',
    choices: [
      'Fences 670 and 2,190; yes, 2,350 is a high outlier.',
      'Fences 860 and 2,000; yes, 2,350 is a high outlier.',
      'Fences 670 and 2,190; no, 2,350 falls inside the fence.',
      'Fences 790 and 2,420; no, 2,350 falls inside the fence.',
    ],
    answerIndex: 0,
    rationale: 'First find IQR = Q3 - Q1 = 1,620 - 1,240 = 380, so 1.5 x IQR = 570. The lower fence is 1,240 - 570 = 670 and the upper fence is 1,620 + 570 = 2,190. Because 2,350 > 2,190, the maximum value is a high outlier.',
    choiceRationales: [
      'Best answer. IQR = 380 gives 1.5 x IQR = 570, yielding fences 670 and 2,190, so 2,350 exceeds the upper fence.',
      '860 and 2,000 move only 1.0 x IQR = 380 beyond the quartiles; the outlier rule uses 1.5 x IQR, so these fences sit too close to the box and would flag too many values.',
      'The fences 670 and 2,190 are computed accurately, but 2,350 clearly exceeds 2,190 and therefore qualifies as an outlier.',
      '790 and 2,420 misuse the median or wrong quartile spread rather than Q1 - 1.5(IQR) and Q3 + 1.5(IQR).',
    ],
    mathCheck: () => {
      const iqr = 1620 - 1240;
      const lower = 1240 - 1.5 * iqr;
      const upper = 1620 + 1.5 * iqr;
      assertClose(iqr, 380, 1e-9, 'u1-1.8 iqr');
      assertClose(lower, 670, 1e-9, 'u1-1.8 lower fence');
      assertClose(upper, 2190, 1e-9, 'u1-1.8 upper fence');
      if (!(2350 > upper)) throw new Error('2350 must exceed upper fence');
    },
  },
  // 1.9 transfer (mathCheck #5)
  {
    topicId: '1.9',
    slice: 'transfer',
    practiceId: '2.D',
    cognitiveProcess: 'Compare relative standing across distributions using z-scores',
    prompt: 'On a regional physics exam (mean 72, SD 8), Maya scored 86. On a chemistry exam (mean 64, SD 10), Liam scored 82. Whose score has the higher standardized standing relative to their exam distribution?',
    choices: [
      'Liam (z = 1.80) slightly exceeds Maya (z = 1.75).',
      'Maya (z = 1.75) exceeds Liam (z = 1.80) by raw score.',
      'Maya (z = 2.00) exceeds Liam (z = 1.60) on spread.',
      'Both students share identical standing at z = 1.75.',
    ],
    answerIndex: 0,
    rationale: 'Standardizing each score gives z_Maya = (86 - 72) / 8 = 14 / 8 = 1.75 and z_Liam = (82 - 64) / 10 = 18 / 10 = 1.80. Although Maya earned a higher raw score, Liam placed slightly further above his exam mean in standard deviation units.',
    choiceRationales: [
      'Best answer. Liam sits at z = (82 - 64)/10 = 1.80, edging out Maya at z = (86 - 72)/8 = 1.75.',
      'A higher raw score does not mean a higher standing when the exams have different means and SDs; comparing z-scores, 1.75 is below 1.80, so the raw-score ranking reverses.',
      'Neither z-score equals 2.00 or 1.60; dividing 14 by 8 yields 1.75 and dividing 18 by 10 yields 1.80.',
      'The z-scores are not identical: Maya\'s is 14 / 8 = 1.75, but Liam\'s is 18 / 10, a different value; each score must be standardized with its own exam\'s mean and SD.',
    ],
    mathCheck: () => {
      const zMaya = (86 - 72) / 8;
      const zLiam = (82 - 64) / 10;
      assertClose(zMaya, 1.75, 1e-9, 'u1-1.9 zMaya');
      assertClose(zLiam, 1.80, 1e-9, 'u1-1.9 zLiam');
    },
  },
  // 1.9 depth (mathCheck #6)
  {
    topicId: '1.9',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'Evaluate resistance of median and IQR versus mean and SD',
    prompt: 'Nine delivery times in minutes are 18, 20, 21, 22, 24, 25, 27, 29, and 30. If a recording error changes 30 to 90, which summary statistics remain completely unchanged?',
    choices: [
      'The median (24) and the IQR (7.5) remain unchanged.',
      'The mean (24) and the median (24) remain unchanged.',
      'The IQR (7.5) and the range (12) remain unchanged.',
      'The standard deviation and the median remain unchanged.',
    ],
    answerIndex: 0,
    rationale: 'The ordered dataset has median 24 (5th value), Q1 = (20 + 21)/2 = 20.5, and Q3 = (27 + 29)/2 = 28.0, so IQR = 7.5. Changing only the largest value from 30 to 90 leaves middle positions intact, so median and IQR are unchanged while mean, SD, and range all increase.',
    choiceRationales: [
      'Best answer. Median (24) and IQR (28.0 - 20.5 = 7.5) are resistant because altering the maximum does not shift middle ranks.',
      'The arithmetic mean increases from 24.0 to 30.67 when 60 minutes are added to the sum of nine observations.',
      'The range jumps from 30 - 18 = 12 to 90 - 18 = 72 because the maximum observation directly determines the range.',
      'Standard deviation squares deviations from the mean and rises sharply when an extreme high outlier replaces 30.',
    ],
    mathCheck: () => {
      const base = [18, 20, 21, 22, 24, 25, 27, 29, 30];
      const err = [18, 20, 21, 22, 24, 25, 27, 29, 90];
      const q1 = (base[1] + base[2]) / 2;
      const q3 = (base[6] + base[7]) / 2;
      assertClose(base[4], 24, 1e-9, 'u1-1.9 med');
      assertClose(q3 - q1, 7.5, 1e-9, 'u1-1.9 iqr');
      const meanBase = base.reduce((a, b) => a + b, 0) / base.length;
      const meanErr = err.reduce((a, b) => a + b, 0) / err.length;
      assertClose(meanBase, 24, 1e-9, 'u1-1.9 meanBase');
      if (!(meanErr > 30.6)) throw new Error('Expected meanErr > 30.6');
    },
  },
  // 1.10 transfer
  {
    topicId: '1.10',
    slice: 'transfer',
    practiceId: '1.C',
    cognitiveProcess: 'Determine valid scope of inference from random sampling and random assignment',
    prompt: 'Researchers recruit 120 volunteer marathoners at a local expo and randomly assign half to a new carbohydrate gel and half to a standard gel, observing significantly faster finish times in the new-gel group. What scope of inference is justified?',
    choices: [
      'Cause-and-effect for similar volunteers, not all marathoners.',
      'Generalization to all marathoners, but no causal conclusion.',
      'Both cause-and-effect and generalization to all U.S. runners.',
      'Neither causal inference nor inference to the study volunteers.',
    ],
    answerIndex: 0,
    rationale: 'Random assignment of treatments controls confounding variables and supports a cause-and-effect conclusion for participants like these volunteers. Because subjects were volunteers rather than a random sample of all marathoners, statistical generalization to the wider population is not justified.',
    choiceRationales: [
      'Best answer. Random assignment supports causal inference, while volunteer recruitment restricts generalization beyond similar volunteers.',
      'This reverses the two inference pillars: volunteers prevent broad generalization, whereas random assignment does allow causal claims.',
      'Without random sampling from all U.S. runners, results cannot be statistically generalized to the entire national runner population.',
      'Random assignment in a controlled experiment does justify causal conclusions regarding the treatment effect among the subjects studied.',
    ],
  },
  // 1.11 transfer (mathCheck #7)
  {
    topicId: '1.11',
    slice: 'transfer',
    practiceId: '1.C',
    cognitiveProcess: 'Design a proportionally allocated stratified random sample',
    prompt: 'A high school of 1,600 students has 480 freshmen, 400 sophomores, 360 juniors, and 360 seniors. A counselor selects a stratified random sample of 80 students with proportional allocation by grade level. How many freshmen and how many juniors should be randomly selected?',
    choices: [
      '24 freshmen and 18 juniors from their respective grade strata.',
      '20 freshmen and 20 juniors using equal allocation by stratum.',
      '30 freshmen and 15 juniors using inverse grade proportions.',
      '48 freshmen and 36 juniors matching ten percent of each grade.',
    ],
    answerIndex: 0,
    rationale: 'With sample fraction 80 / 1,600 = 0.05 (5 percent of each stratum), the counselor selects 0.05(480) = 24 freshmen, 0.05(400) = 20 sophomores, 0.05(360) = 18 juniors, and 0.05(360) = 18 seniors, summing exactly to 80.',
    choiceRationales: [
      'Best answer. Sampling 5 percent of each stratum yields 24 freshmen and 18 juniors, preserving exact population grade proportions.',
      'Equal allocation of 20 per grade ignores that freshmen make up 30 percent of the school while juniors make up 22.5 percent.',
      '30 freshmen and 15 juniors distort the 480-to-360 ratio (4:3) into a 2:1 ratio that violates proportional allocation.',
      'Selecting 48 freshmen and 36 juniors samples 10 percent per stratum and totals 160 students rather than the planned 80.',
    ],
    mathCheck: () => {
      const f = 80 / 1600;
      assertClose(f * 480, 24, 1e-9, 'u1-1.11 freshmen');
      assertClose(f * 360, 18, 1e-9, 'u1-1.11 juniors');
      assertClose(f * (480 + 400 + 360 + 360), 80, 1e-9, 'u1-1.11 total');
    },
  },
  // 1.12 transfer
  {
    topicId: '1.12',
    slice: 'transfer',
    practiceId: '1.C',
    cognitiveProcess: 'Distinguish undercoverage, nonresponse, and response bias with direction',
    prompt: 'A city parks department mails a survey asking residents whether they support raising local taxes to expand dog parks, and only 14 percent of recipients return the questionnaire. Which bias most directly threatens this estimate and in what direction?',
    choices: [
      'Nonresponse bias; likely overestimates support from strong opinions.',
      'Undercoverage bias; likely eliminates all homeowners from the frame.',
      'Cluster bias; likely reduces sample variability to nearly zero.',
      'Placebo bias; likely causes respondents to underreport park visits.',
    ],
    answerIndex: 0,
    rationale: 'An 86 percent nonresponse rate creates severe nonresponse bias because residents with strong positive interest in dog parks are disproportionately motivated to complete and return the mailed questionnaire, likely inflating the estimated support rate.',
    choiceRationales: [
      'Best answer. Low return rates create nonresponse bias, and engaged dog-park advocates are likelier to reply, overestimating support.',
      'Undercoverage occurs when groups are omitted from the sampling frame before selection, not when chosen households fail to reply.',
      'Cluster sampling is a probability sampling design rather than a survey return failure, and clustering typically increases variability.',
      'The placebo effect applies to experimental treatment perception rather than low mail-in return rates on opinion questionnaires.',
    ],
  },
  // 1.13 depth
  {
    topicId: '1.13',
    slice: 'depth',
    practiceId: '1.C',
    cognitiveProcess: 'Select an appropriate blocking variable in a randomized block design',
    prompt: 'Agronomists test three organic fertilizers on tomato yield across 36 greenhouse plots arranged in three sunlit south bays and three shaded north bays. Why should the researchers block by sunlight exposure before randomly assigning fertilizers?',
    choices: [
      'Blocking separates sunlight variation from fertilizer differences.',
      'Blocking eliminates any need to randomly assign fertilizers to plots.',
      'Blocking ensures every south bay receives only the best fertilizer.',
      'Blocking allows results to generalize to every outdoor farm crop.',
    ],
    answerIndex: 0,
    rationale: 'Sunlight exposure strongly affects tomato yield. Forming homogeneous blocks (south sunlit plots vs. north shaded plots) and randomly assigning all three fertilizers within each block reduces unexplained plot-to-plot variability, making true fertilizer differences easier to detect.',
    choiceRationales: [
      'Best answer. Blocking groups plots with similar light so sunlight variation does not obscure true yield differences among fertilizers.',
      'Random assignment of treatments within each block remains essential to prevent confounding inside each sunlight stratum.',
      'Assigning one fertilizer exclusively to sunlit bays would confound fertilizer with sunlight rather than controlling for it.',
      'Blocking improves internal precision within the experiment but does not convert greenhouse plots into a random sample of outdoor farms.',
    ],
  },
  // 1.13 transfer (mathCheck #8)
  {
    topicId: '1.13',
    slice: 'transfer',
    practiceId: '1.C',
    cognitiveProcess: 'Identify experimental factors, levels, and total treatments in a factorial design',
    prompt: 'A sleep clinic tests two mattress firmness settings (medium, firm), three room temperatures (64 F, 68 F, 72 F), and two lighting protocols (dim, dark) on sleep efficiency. How many distinct treatments exist, and if 8 subjects are assigned to each, how many subjects are needed?',
    choices: [
      '12 distinct treatments requiring 96 total experimental subjects.',
      '7 distinct treatments requiring 56 total experimental subjects.',
      '6 distinct treatments requiring 48 total experimental subjects.',
      '16 distinct treatments requiring 128 total experimental subjects.',
    ],
    answerIndex: 0,
    rationale: 'A factorial design combines every level across all explanatory factors: 2 firmness levels x 3 temperatures x 2 lighting protocols = 12 distinct treatments. With 8 replicated subjects per treatment, the experiment requires 12 x 8 = 96 subjects.',
    choiceRationales: [
      'Best answer. Multiplying factor levels gives 2 x 3 x 2 = 12 treatments, and 12 x 8 = 96 subjects total.',
      'Adding factor levels (2 + 3 + 2 = 7) ignores that treatments are Cartesian combinations of levels across factors.',
      '6 treatments counts only the 2 x 3 combinations of firmness and temperature while omitting the two lighting protocols.',
      '16 treatments miscomputes 2 x 3 x 2 as 2^4, inflating the required sample size from 96 to 128 subjects.',
    ],
    mathCheck: () => {
      const treatments = 2 * 3 * 2;
      assertClose(treatments, 12, 1e-9, 'u1-1.13 treatments');
      assertClose(treatments * 8, 96, 1e-9, 'u1-1.13 subjects');
    },
  },
];

const WAVE7_UNIT2_ITEMS = [
  // 2.1 depth
  {
    topicId: '2.1',
    slice: 'depth',
    practiceId: '2.D',
    cognitiveProcess: 'Interpret association from a segmented bar chart of two categorical variables',
    prompt: 'A segmented bar chart shows commuter mode (rail, bus, bike) across three city zones (downtown, midtown, suburbs). The rail segment fills 62 percent of downtown, 40 percent of midtown, and 18 percent of suburbs. What does this display indicate?',
    choices: [
      'An association exists because mode distributions differ across zones.',
      'The two variables are independent because every bar reaches 100 percent.',
      'Downtown has more total commuters than midtown and the suburbs.',
      'Commuter mode causes residents to relocate closer to rail stations.',
    ],
    answerIndex: 0,
    rationale: 'When conditional distributions of one categorical variable vary noticeably across categories of the second variable—here rail share drops from 62 percent to 18 percent—there is an association between commuter mode and city zone.',
    choiceRationales: [
      'Best answer. Substantially different conditional rail proportions across zones demonstrate an association between zone and mode.',
      'Every bar in a segmented bar chart sums to 100 percent by construction; independence would require identical segment heights across zones.',
      'Segmented bar charts display conditional percentages rather than raw group counts, so total commuter counts cannot be read from bar heights.',
      'These data come from observation and show only that mode shares differ by zone; they cannot show that commuting choices cause people to move, since rail access, housing costs, or other factors fit equally well.',
    ],
  },
  // 2.2 depth (mathCheck #9)
  {
    topicId: '2.2',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'Compute conditional and joint relative frequencies from a two-way table',
    prompt: 'Among 400 library patrons, 160 hold digital-only cards and 240 hold full-access cards. Of digital-only holders, 104 borrowed an audiobook last month; of full-access holders, 96 borrowed an audiobook. What is the conditional probability a patron holds a full-access card given they borrowed an audiobook?',
    choices: [
      '0.48, calculated as 96 divided by 200 audiobook borrowers.',
      '0.40, calculated as 96 divided by 240 full-access holders.',
      '0.24, calculated as 96 divided by all 400 library patrons.',
      '0.60, calculated as 240 divided by all 400 library patrons.',
    ],
    answerIndex: 0,
    rationale: 'Conditioning on borrowing an audiobook restricts the denominator to all 104 + 96 = 200 audiobook borrowers. Of those 200 borrowers, 96 hold full-access cards, giving P(Full-Access | Audiobook) = 96 / 200 = 0.48.',
    choiceRationales: [
      'Best answer. Restricting to the 200 audiobook borrowers yields P(Full-Access | Audiobook) = 96 / 200 = 0.48.',
      '0.40 = 96 / 240 reverses the condition by computing P(Audiobook | Full-Access) instead of P(Full-Access | Audiobook).',
      '0.24 = 96 / 400 is the joint probability P(Full-Access and Audiobook) rather than the conditional probability.',
      '0.60 = 240 / 400 is the marginal probability of holding a full-access card regardless of audiobook borrowing.',
    ],
    mathCheck: () => {
      assertClose(96 / (104 + 96), 0.48, 1e-9, 'u2-2.2 cond prob');
    },
  },
  // 2.2 transfer
  {
    topicId: '2.2',
    slice: 'transfer',
    practiceId: '2.D',
    cognitiveProcess: 'Recognize Simpson paradox when aggregating across a lurking variable',
    prompt: 'Clinic X has a higher recovery rate than Clinic Y for both mild cases (92 percent vs. 88 percent) and severe cases (60 percent vs. 55 percent), yet Clinic Y has a higher overall recovery rate when all patients are combined. What explains this reversal?',
    choices: [
      'Clinic X treats a much larger share of severe cases than Clinic Y.',
      'Clinic X recorded arithmetic errors when computing its totals.',
      'Severity and recovery rate must be statistically independent.',
      'Clinic Y treated a larger total number of severe cases than mild.',
    ],
    answerIndex: 0,
    rationale: 'This is Simpson paradox: because severe cases have lower recovery rates overall, if Clinic X handles a much higher proportion of severe cases than Clinic Y, Clinic X aggregate recovery rate is weighted down despite outperforming Clinic Y in every severity subgroup.',
    choiceRationales: [
      'Best answer. Unequal case-mix weights pull Clinic X overall rate down because severe cases dominate its caseload.',
      'No arithmetic error is needed: an overall rate is a weighted average of subgroup rates, and when two clinics have different case mixes the combined comparison can reverse (Simpson\'s paradox).',
      'If severity and recovery were independent, changing the severe-case mix would not alter overall recovery rates.',
      'If Clinic Y treated mostly severe cases, Clinic Y overall recovery rate would be pulled downward rather than upward.',
    ],
  },
  // 2.3 transfer
  {
    topicId: '2.3',
    slice: 'transfer',
    practiceId: '3.A',
    cognitiveProcess: 'Design a valid random-digit assignment for a probability simulation',
    prompt: 'An archery team hits the inner ring on 35 percent of independent arrows. To simulate the number of inner-ring hits in a 5-arrow round using two-digit random numbers 00 to 99, which assignment is valid?',
    choices: [
      'Assign 00-34 to hit, 35-99 to miss; read 5 pairs with repeats allowed.',
      'Assign 01-35 to hit, 36-99 to miss; skip 00 and prohibit repeats.',
      'Assign 00-35 to hit, 36-99 to miss; read 5 pairs with repeats allowed.',
      'Assign 00-34 to hit, 35-99 to miss; stop after the first hit occurs.',
    ],
    answerIndex: 0,
    rationale: 'The integers 00 through 34 contain exactly 35 equally likely two-digit outcomes out of 100 (probability 0.35), and 35 through 99 represent the 65 miss outcomes. Because arrows are independent, repeated two-digit numbers must be allowed across the 5 trials.',
    choiceRationales: [
      'Best answer. 00-34 covers 35 of 100 equally likely pairs (0.35), and allowing repeats preserves independence across 5 arrows.',
      'Skipping 00 leaves 99 outcomes (35/99 != 0.35), and prohibiting repeats violates independence between consecutive arrows.',
      'The range 00-35 includes 36 two-digit numbers rather than 35, inflating the simulated hit probability to 0.36.',
      'Stopping after the first hit simulates a geometric waiting time rather than counting hits in a fixed 5-arrow round.',
    ],
  },
  // 2.4 depth (mathCheck #10)
  {
    topicId: '2.4',
    slice: 'depth',
    practiceId: '3.A',
    cognitiveProcess: 'Apply the general addition rule and complement rule',
    prompt: 'At a community college, 55 percent of students enroll in a math course (M), 42 percent enroll in a lab science course (S), and 23 percent enroll in both. What is the probability a randomly chosen student enrolls in neither M nor S?',
    choices: [
      '0.26, found as 1 minus (0.55 + 0.42 - 0.23).',
      '0.74, found as 0.55 + 0.42 - 0.23 directly.',
      '0.03, found as 1 minus (0.55 + 0.42) without overlap.',
      '0.20, found as 1 minus (0.55 + 0.42 - 0.17).',
    ],
    answerIndex: 0,
    rationale: 'By the general addition rule, P(M or S) = 0.55 + 0.42 - 0.23 = 0.74. Taking the complement gives the probability of enrolling in neither course: P(neither) = 1 - 0.74 = 0.26.',
    choiceRationales: [
      'Best answer. P(M or S) = 0.55 + 0.42 - 0.23 = 0.74, so the complement P(neither) = 1 - 0.74 = 0.26.',
      '0.74 is the probability of taking at least one of the two courses rather than taking neither course.',
      '0.03 fails to subtract the 0.23 overlap, double-counting students enrolled in both math and lab science.',
      '0.20 subtracts 0.17 as the overlap, but the problem gives P(M and S) = 0.23; the addition rule must use the stated intersection, so substituting a different number changes the union.',
    ],
    mathCheck: () => {
      const union = 0.55 + 0.42 - 0.23;
      assertClose(union, 0.74, 1e-9, 'u2-2.4 union');
      assertClose(1 - union, 0.26, 1e-9, 'u2-2.4 neither');
    },
  },
  // 2.5 depth
  {
    topicId: '2.5',
    slice: 'depth',
    practiceId: '3.A',
    cognitiveProcess: 'Contrast mutually exclusive events with independent events',
    prompt: 'Two events E and F each have positive probability: P(E) = 0.30 and P(F) = 0.40. If E and F are mutually exclusive, which statement MUST be true?',
    choices: [
      'P(E and F) = 0, so E and F cannot be independent.',
      'P(E and F) = 0.12, so E and F must be independent.',
      'P(E or F) = 0.58 because overlap is subtracted once.',
      'P(E | F) = 0.30 because F never changes E likelihood.',
    ],
    answerIndex: 0,
    rationale: 'Mutually exclusive events cannot occur together, so P(E and F) = 0. Because P(E)P(F) = 0.30(0.40) = 0.12 != 0, two mutually exclusive events with nonzero probabilities can never be independent.',
    choiceRationales: [
      'Best answer. Disjoint events have P(E and F) = 0, which differs from P(E)P(F) = 0.12, proving they are dependent.',
      '0.12 applies the independence multiplication rule, which contradicts the condition that E and F are mutually exclusive.',
      '0.58 subtracts an overlap of 0.12, but mutually exclusive events have no overlap at all; for disjoint events P(E or F) is simply the sum 0.30 + 0.40 = 0.70.',
      'If F occurs, E cannot also occur, so P(E | F) is 0, not 0.30; knowing that F happened rules E out completely, so F does change the likelihood of E.',
    ],
  },
  // 2.6 transfer (mathCheck #11)
  {
    topicId: '2.6',
    slice: 'transfer',
    practiceId: '3.A',
    cognitiveProcess: 'Compute a posterior probability using Bayes rule and a tree structure',
    prompt: 'A screening test is used for a plant virus present in 8 percent of greenhouse seedlings. The test returns positive for 90 percent of infected seedlings and falsely returns positive for 5 percent of healthy seedlings. Given a seedling tests positive, what is the probability it is truly infected?',
    choices: [
      'Approximately 0.610, or 0.072 divided by 0.118.',
      'Approximately 0.900, matching the test sensitivity.',
      'Approximately 0.072, matching the joint probability.',
      'Approximately 0.390, matching the false-positive share.',
    ],
    answerIndex: 0,
    rationale: 'By total probability, P(Pos) = P(Inf)P(Pos|Inf) + P(Healthy)P(Pos|Healthy) = 0.08(0.90) + 0.92(0.05) = 0.072 + 0.046 = 0.118. Applying Bayes rule gives P(Inf | Pos) = 0.072 / 0.118 = 0.6102.',
    choiceRationales: [
      'Best answer. P(Inf | Pos) = 0.072 / (0.072 + 0.046) = 0.072 / 0.118 = 0.610.',
      '0.900 is P(Pos | Inf), confusing test sensitivity with the reverse conditional probability P(Inf | Pos).',
      '0.072 is the joint probability P(Inf and Pos) before dividing by the overall probability of a positive test.',
      '0.390 = 0.046 / 0.118 is the conditional probability that a positive-testing seedling is actually healthy.',
    ],
    mathCheck: () => {
      const tp = 0.08 * 0.90;
      const fp = 0.92 * 0.05;
      assertClose(tp, 0.072, 1e-9, 'u2-2.6 tp');
      assertClose(tp + fp, 0.118, 1e-9, 'u2-2.6 pos');
      assertClose(tp / (tp + fp), 0.610169, 1e-4, 'u2-2.6 bayes');
    },
  },
  // 2.7 transfer (mathCheck #12)
  {
    topicId: '2.7',
    slice: 'transfer',
    practiceId: '3.A',
    cognitiveProcess: 'Test independence and compute union probability for independent events',
    prompt: 'Two backup power generators operate independently during a storm, with failure probabilities 0.15 for Generator A and 0.20 for Generator B. What is the probability that at least one generator fails during the storm?',
    choices: [
      '0.32, calculated as 0.15 + 0.20 - (0.15)(0.20).',
      '0.35, calculated by adding 0.15 and 0.20 directly.',
      '0.03, calculated by multiplying 0.15 and 0.20.',
      '0.68, calculated as (0.85)(0.80) for both working.',
    ],
    answerIndex: 0,
    rationale: 'Because the generators operate independently, P(both fail) = 0.15(0.20) = 0.03. Thus P(at least one fails) = 0.15 + 0.20 - 0.03 = 0.32 (equivalently 1 - 0.85 x 0.80 = 1 - 0.68 = 0.32).',
    choiceRationales: [
      'Best answer. Independence gives P(A and B) = 0.03, so P(A or B) = 0.15 + 0.20 - 0.03 = 0.32.',
      'Adding 0.15 + 0.20 counts the case where both generators fail twice; for independent events that overlap has probability 0.15(0.20) = 0.03 and must be subtracted once.',
      '0.03 is the probability that both generators fail together; the event asked about, at least one failure, also includes the cases where only Generator A or only Generator B fails.',
      '0.68 is the probability that neither generator fails (both stay operational), the complement of the target event.',
    ],
    mathCheck: () => {
      assertClose(0.15 + 0.20 - 0.15 * 0.20, 0.32, 1e-9, 'u2-2.7 union');
      assertClose(1 - 0.85 * 0.80, 0.32, 1e-9, 'u2-2.7 comp');
    },
  },
  // 2.8 depth (mathCheck #13)
  {
    topicId: '2.8',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'Compute mean and standard deviation of a discrete random variable',
    prompt: 'A repair shop tracks daily emergency callouts X with distribution: P(X = 0) = 0.20, P(X = 1) = 0.50, P(X = 2) = 0.20, and P(X = 3) = 0.10. What are the mean and standard deviation of X?',
    choices: [
      'Mean 1.20 callouts and standard deviation 0.872 callouts.',
      'Mean 1.50 callouts and standard deviation 0.872 callouts.',
      'Mean 1.20 callouts and standard deviation 0.760 callouts.',
      'Mean 1.20 callouts and standard deviation 1.118 callouts.',
    ],
    answerIndex: 0,
    rationale: 'The expected value is mu_X = 0(0.2) + 1(0.5) + 2(0.2) + 3(0.1) = 1.20. The variance is (-1.2)^2(0.2) + (-0.2)^2(0.5) + (0.8)^2(0.2) + (1.8)^2(0.1) = 0.288 + 0.020 + 0.128 + 0.324 = 0.760, so sigma_X = sqrt(0.760) = 0.8718.',
    choiceRationales: [
      'Best answer. Weighted expectation gives mu = 1.20, variance = 0.760, and standard deviation sqrt(0.760) = 0.872.',
      '1.50 is the unweighted average of 0, 1, 2, and 3, ignoring the unequal probabilities assigned to each outcome.',
      '0.760 is the variance of X; taking the square root is required to obtain the standard deviation in callout units.',
      '1.118 treats the outcomes as equally likely (SD of {0,1,2,3}) instead of weighting squared deviations by their probabilities.',
    ],
    mathCheck: () => {
      const xs = [0, 1, 2, 3];
      const ps = [0.2, 0.5, 0.2, 0.1];
      const mu = xs.reduce((s, x, i) => s + x * ps[i], 0);
      const v = xs.reduce((s, x, i) => s + (x - mu) ** 2 * ps[i], 0);
      assertClose(mu, 1.20, 1e-9, 'u2-2.8 mu');
      assertClose(v, 0.76, 1e-9, 'u2-2.8 var');
      assertClose(Math.sqrt(v), 0.8717798, 1e-4, 'u2-2.8 sd');
    },
  },
  // 2.9 depth (mathCheck #14)
  {
    topicId: '2.9',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'Find mean and SD of a difference of independent random variables',
    prompt: 'Machine A fills bottles with mean 502 mL and SD 3 mL, while Machine B fills bottles with mean 498 mL and SD 4 mL, independently. For the difference D = A - B between one randomly chosen bottle from each machine, what are mu_D and sigma_D?',
    choices: [
      'Mean 4 mL and standard deviation 5 mL.',
      'Mean 4 mL and standard deviation 1 mL.',
      'Mean 4 mL and standard deviation 7 mL.',
      'Mean 4 mL and standard deviation 25 mL.',
    ],
    answerIndex: 0,
    rationale: 'Means subtract directly: mu_D = 502 - 498 = 4 mL. Because Machine A and Machine B are independent, variances always ADD even when subtracting random variables: sigma_D = sqrt(3^2 + 4^2) = sqrt(9 + 16) = 5 mL.',
    choiceRationales: [
      'Best answer. Means subtract (502 - 498 = 4 mL) while independent variances add: sqrt(3^2 + 4^2) = 5 mL.',
      'Subtracting standard deviations (4 - 3 = 1) is invalid because uncertainty compounds rather than cancels across independent bottles.',
      'Adding standard deviations directly (3 + 4 = 7) forgets that variances, not standard deviations, add for independent variables.',
      '25 is the variance of the difference D (9 + 16); taking the square root yields the standard deviation of 5 mL.',
    ],
    mathCheck: () => {
      assertClose(502 - 498, 4, 1e-9, 'u2-2.9 muD');
      assertClose(Math.sqrt(3 * 3 + 4 * 4), 5, 1e-9, 'u2-2.9 sdD');
    },
  },
  // 2.9 transfer (mathCheck #15)
  {
    topicId: '2.9',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'Contrast summing independent draws with scaling a single draw',
    prompt: 'Each passenger carry-on bag has mean weight 18 lb and SD 4 lb, independently. Compare the SD of the total weight of 4 distinct independent bags (T = X1 + X2 + X3 + X4) with the SD of quadrupling one bag weight (W = 4X1).',
    choices: [
      'SD(T) = 8 lb, whereas SD(W) = 16 lb.',
      'SD(T) = 16 lb, whereas SD(W) = 8 lb.',
      'Both SD(T) and SD(W) equal 16 lb.',
      'SD(T) = 8 lb, whereas SD(W) = 4 lb.',
    ],
    answerIndex: 0,
    rationale: 'Summing 4 independent bags adds 4 variances: Var(T) = 4(4^2) = 64, so SD(T) = sqrt(64) = 8 lb. Multiplying a single bag by 4 scales its SD linearly: SD(4X1) = 4(4) = 16 lb, because one extreme bag gets magnified fourfold with no averaging cancellation.',
    choiceRationales: [
      'Best answer. Independent sum has SD = sqrt(4 * 16) = 8 lb, while scaling one variable by 4 gives SD = 4 * 4 = 16 lb.',
      'This swaps the two formulas: summing independent variables grows as sqrt(n), whereas linear scaling grows linearly with n.',
      'Treating T and W as having the same variance confuses independent draws with multiplying a single random variable by a constant.',
      'Multiplying a random variable by 4 multiplies its standard deviation by 4 to 16 lb rather than leaving it unchanged at 4 lb.',
    ],
    mathCheck: () => {
      assertClose(Math.sqrt(4 * 4 * 4), 8, 1e-9, 'u2-2.9 sdT');
      assertClose(4 * 4, 16, 1e-9, 'u2-2.9 sdW');
    },
  },
  // 2.10 depth (mathCheck #16)
  {
    topicId: '2.10',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'Calculate an exact binomial probability and binomial parameters',
    prompt: 'A quality engineer inspects 6 independent microchips from a large batch where 20 percent have a cosmetic mark. What is the exact probability that at most 1 of the 6 microchips has a cosmetic mark?',
    choices: [
      'Approximately 0.6554, summing P(X = 0) and P(X = 1).',
      'Approximately 0.3932, representing only P(X = 1).',
      'Approximately 0.2621, representing only P(X = 0).',
      'Approximately 0.3446, representing P(X >= 2).',
    ],
    answerIndex: 0,
    rationale: 'Here X ~ Binomial(n = 6, p = 0.20). Computing P(X = 0) = (0.8)^6 = 0.262144 and P(X = 1) = 6(0.2)(0.8)^5 = 0.393216, their sum is P(X <= 1) = 0.262144 + 0.393216 = 0.65536, or approximately 0.6554.',
    choiceRationales: [
      'Best answer. P(X <= 1) = (0.8)^6 + 6(0.2)(0.8)^5 = 0.26214 + 0.39322 = 0.6554.',
      '0.3932 is P(X = 1) only; the phrase at most 1 also covers the case of zero marked chips, so the probability that no chip is marked must be included as well.',
      '0.2621 is only P(X = 0) and omits the probability P(X = 1) = 0.3932 that exactly one chip has a mark.',
      '0.3446 = 1 - 0.6554 is P(X >= 2), the complement of the requested event; at most 1 marked chip means 0 or 1 marked chips, so this value answers the opposite question.',
    ],
    mathCheck: () => {
      const p0 = comb(6, 0) * (0.2 ** 0) * (0.8 ** 6);
      const p1 = comb(6, 1) * (0.2 ** 1) * (0.8 ** 5);
      assertClose(p0 + p1, 0.65536, 1e-5, 'u2-2.10 binom');
    },
  },
  // 2.10 transfer (mathCheck #17)
  {
    topicId: '2.10',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'Compute geometric waiting-time probabilities',
    prompt: 'A software build pipeline succeeds independently on 70 percent of runs. Let Y be the number of runs needed until the first failed build occurs (failure probability 0.30). What is the probability that the first failure happens after the third run, P(Y > 3)?',
    choices: [
      '0.343, calculated as (0.70)^3 for three initial successes.',
      '0.147, calculated as (0.70)^2(0.30) for failing on run 3.',
      '0.657, calculated as 1 minus (0.70)^3 for within 3 runs.',
      '0.027, calculated as (0.30)^3 for three initial failures.',
    ],
    answerIndex: 0,
    rationale: 'For the first failure to occur strictly after the third run, all three initial runs must succeed (no failure on runs 1, 2, or 3). With success probability 0.70 per independent run, P(Y > 3) = (0.70)^3 = 0.343.',
    choiceRationales: [
      'Best answer. Waiting past run 3 for the first failure requires 3 consecutive successes: (0.70)^3 = 0.343.',
      '0.147 = (0.70)^2(0.30) is P(Y = 3), the probability that the first failure occurs exactly on the third run.',
      '0.657 = 1 - 0.343 is P(Y <= 3), the probability that at least one failure occurs within the first three runs.',
      '0.027 = (0.30)^3 is the probability that all three initial runs fail rather than all three succeeding.',
    ],
    mathCheck: () => {
      assertClose(0.7 ** 3, 0.343, 1e-9, 'u2-2.10 geom tail');
    },
  },
  // 2.11 depth (mathCheck #18)
  {
    topicId: '2.11',
    slice: 'depth',
    practiceId: '3.A',
    cognitiveProcess: 'Calculate a normal distribution tail probability using z-scores',
    prompt: 'Battery lifetimes for a smartwatch model follow a normal distribution with mean 36 hours and standard deviation 4 hours. Approximately what proportion of batteries last longer than 42 hours?',
    choices: [
      'Approximately 0.0668, corresponding to z = +1.50 upper tail.',
      'Approximately 0.9332, corresponding to z = +1.50 lower tail.',
      'Approximately 0.1587, corresponding to z = +1.00 upper tail.',
      'Approximately 0.0228, corresponding to z = +2.00 upper tail.',
    ],
    answerIndex: 0,
    rationale: 'Standardizing 42 hours yields z = (42 - 36) / 4 = +1.50. The standard normal area below z = 1.50 is 0.9332, so the upper-tail probability of lasting longer than 42 hours is 1 - 0.9332 = 0.0668.',
    choiceRationales: [
      'Best answer. z = (42 - 36)/4 = 1.50 gives upper-tail area 1 - 0.9332 = 0.0668.',
      '0.9332 is the proportion of batteries lasting less than 42 hours, the area to the left of z = 1.50; the question asks for longer than 42 hours, which is the upper tail.',
      '0.1587 is the upper-tail area above z = 1.00, which corresponds to 40 hours; 42 hours lies farther above the mean, so fewer batteries outlast it and its tail area is smaller.',
      '0.0228 is the upper-tail area above z = 2.00, which corresponds to 44 hours; 42 hours is only 6 hours, or 1.5 SDs, above the mean of 36, so the wrong z-value was used.',
    ],
    mathCheck: () => {
      const z = (42 - 36) / 4;
      assertClose(z, 1.5, 1e-9, 'u2-2.11 z');
      assertClose(1 - normCdf(z), 0.066807, 1e-4, 'u2-2.11 tail');
    },
  },
  // 2.11 transfer (mathCheck #19)
  {
    topicId: '2.11',
    slice: 'transfer',
    practiceId: '3.A',
    cognitiveProcess: 'Determine a normal quantile from a target percentile',
    prompt: 'Scores on a standardized mechanical aptitude test are approximately normal with mean 500 and standard deviation 60. An apprenticeship admits only applicants in the top 10 percent (z* = 1.282). What minimum score is required?',
    choices: [
      'Approximately 577 points, found as 500 + 1.282(60).',
      'Approximately 599 points, found as 500 + 1.645(60).',
      'Approximately 423 points, found as 500 - 1.282(60).',
      'Approximately 560 points, found as 500 + 1.000(60).',
    ],
    answerIndex: 0,
    rationale: 'The top 10 percent corresponds to the 90th percentile, where z = +1.282. Converting back to raw score units gives x = mu + z(sigma) = 500 + 1.282(60) = 500 + 76.92 = 576.92, or approximately 577 points.',
    choiceRationales: [
      'Best answer. The 90th percentile uses z = 1.282, giving 500 + 1.282(60) = 576.9, or about 577 points.',
      '599 uses z = 1.645, which marks the 95th percentile (top 5 percent) rather than the 90th percentile.',
      '423 = 500 - 1.282(60) is the 10th percentile, the cutoff for the bottom 10 percent; the top 10 percent lies above the mean, so the z-value must be added rather than subtracted.',
      '560 uses z = 1.00, the cutoff for roughly the top 16 percent; admitting only the top 10 percent requires a higher cutoff, set by the stated value z* = 1.282.',
    ],
    mathCheck: () => {
      assertClose(500 + 1.282 * 60, 576.92, 1e-2, 'u2-2.11 quantile');
    },
  },
  // 2.12 transfer (mathCheck #20)
  {
    topicId: '2.12',
    slice: 'transfer',
    practiceId: '3.C',
    cognitiveProcess: 'Apply the Central Limit Theorem to a sample mean probability',
    prompt: 'Customer checkout totals at a grocery chain are right-skewed with mean $48 and standard deviation $16. For a random sample of n = 64 customers, what is the approximate probability that the sample mean checkout total exceeds $51?',
    choices: [
      'Approximately 0.0668, using SE = $2 and z = +1.50.',
      'Approximately 0.4256, using SD = $16 and z = +0.19.',
      'Approximately 0.0013, using SE = $1 and z = +3.00.',
      'Cannot be approximated because individual totals are skewed.',
    ],
    answerIndex: 0,
    rationale: 'Because n = 64 >= 30, the Central Limit Theorem ensures x-bar is approximately normal with mean $48 and standard error SE = 16 / sqrt(64) = 16 / 8 = $2. Thus z = (51 - 48) / 2 = +1.50, giving P(x-bar > 51) = 1 - 0.9332 = 0.0668.',
    choiceRationales: [
      'Best answer. By the CLT (n = 64 >= 30), SE = 16/8 = 2, z = (51 - 48)/2 = 1.50, and upper tail = 0.0668.',
      '0.4256 uses sigma = $16, the spread of single checkout totals; a mean of 64 customers varies far less, so its standard error is 16 divided by sqrt(64) before standardizing.',
      '0.0013 uses a standard error of $1, which comes from dividing 16 by 16 instead of by sqrt(64) = 8; halving the SE doubles z and makes the tail probability far too small.',
      'Even for right-skewed populations, n = 64 is large enough for the Central Limit Theorem to make x-bar approximately normal.',
    ],
    mathCheck: () => {
      const se = 16 / Math.sqrt(64);
      const z = (51 - 48) / se;
      assertClose(se, 2, 1e-9, 'u2-2.12 se');
      assertClose(z, 1.5, 1e-9, 'u2-2.12 z');
      assertClose(1 - normCdf(z), 0.066807, 1e-4, 'u2-2.12 clt prob');
    },
  },
];

const WAVE7_UNIT3_ITEMS = [
  // 3.1 depth
  {
    topicId: '3.1',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'Evaluate bias and variability of point estimators',
    prompt: 'Two candidate estimators for a population parameter theta are compared via simulation: Estimator A has mean equal to theta and SD 0.14, while Estimator B has mean equal to theta and SD 0.05. How do they compare?',
    choices: [
      'Both are unbiased, and Estimator B has lower sampling variability.',
      'Estimator A is biased, whereas Estimator B is unbiased and precise.',
      'Both have equal precision because both center on the true theta.',
      'Estimator B is biased because smaller spread implies undercoverage.',
    ],
    answerIndex: 0,
    rationale: 'An estimator is unbiased when the mean of its sampling distribution equals the true parameter theta. Both A and B satisfy E(estimator) = theta, while B has much smaller standard deviation (0.05 vs. 0.14), making B more precise.',
    choiceRationales: [
      'Best answer. Both center at theta (unbiased), and B smaller SD (0.05 vs. 0.14) gives tighter precision around theta.',
      'Estimator A is centered at theta so it is unbiased; its weakness is larger variability rather than systematic bias.',
      'Being centered on theta makes both estimators unbiased, but precision is about spread: Estimator A\'s SD of 0.14 is almost three times Estimator B\'s 0.05, so their precision differs.',
      'Lower sampling variability improves precision around theta and does not introduce bias when the distribution remains centered at theta.',
    ],
  },
  // 3.2 depth (mathCheck #21)
  {
    topicId: '3.2',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'Check Large Counts and 10% conditions and compute SD of p-hat',
    prompt: 'In a large state where 36 percent of registered voters favor a transit bond, a pollster draws an SRS of n = 400 voters. Verify Large Counts and determine the standard deviation of the sampling distribution of p-hat.',
    choices: [
      'Large Counts passes (144, 256 >= 10); SD(p-hat) = 0.024.',
      'Large Counts passes (144, 256 >= 10); SD(p-hat) = 0.048.',
      'Large Counts fails because np = 144 exceeds 10 percent of 400.',
      'Large Counts passes (144, 256 >= 10); SD(p-hat) = 0.000576.',
    ],
    answerIndex: 0,
    rationale: 'Checking Large Counts: np = 400(0.36) = 144 >= 10 and n(1 - p) = 400(0.64) = 256 >= 10, so p-hat is approximately normal. Its standard deviation is sqrt(0.36 * 0.64 / 400) = sqrt(0.2304 / 400) = 0.48 / 20 = 0.024.',
    choiceRationales: [
      'Best answer. Both expected counts exceed 10, and SD(p-hat) = sqrt(0.36 * 0.64 / 400) = 0.024.',
      '0.048 divides 0.48 by 10 instead of sqrt(400) = 20, which is the standard deviation for a sample of 100 rather than 400; it doubles the true spread of p-hat.',
      'The 10 percent condition compares sample size n to the statewide voter population, not np to sample size n.',
      '0.000576 is p(1 - p)/n, the variance of p-hat; a standard deviation is the square root of the variance, so this value is in squared units and far too small.',
    ],
    mathCheck: () => {
      const sd = Math.sqrt((0.36 * 0.64) / 400);
      assertClose(400 * 0.36, 144, 1e-9, 'u3-3.2 np');
      assertClose(sd, 0.024, 1e-9, 'u3-3.2 sd');
    },
  },
  // 3.3 depth (mathCheck #22)
  {
    topicId: '3.3',
    slice: 'depth',
    practiceId: '4.C',
    cognitiveProcess: 'Compute a one-sample z-interval for a population proportion',
    prompt: 'In an SRS of 250 commuters from a metro area of 500,000, 150 report using mobile fare apps (p-hat = 0.60). What is the 95 percent confidence interval (z* = 1.96) for the true proportion of metro commuters using mobile fare apps?',
    choices: [
      '0.60 plus or minus 0.0607, or (0.5393, 0.6607).',
      '0.60 plus or minus 0.0310, or (0.5690, 0.6310).',
      '0.60 plus or minus 0.0509, or (0.5491, 0.6509).',
      '0.60 plus or minus 0.0798, or (0.5202, 0.6798).',
    ],
    answerIndex: 0,
    rationale: 'First compute SE = sqrt(0.60 * 0.40 / 250) = sqrt(0.00096) = 0.030984. Multiplying by z* = 1.96 gives margin of error ME = 1.96(0.030984) = 0.06073, yielding the 95 percent interval (0.5393, 0.6607).',
    choiceRationales: [
      'Best answer. SE = sqrt(0.24/250) = 0.03098, ME = 1.96 * 0.03098 = 0.0607, giving (0.5393, 0.6607).',
      '0.0310 is one standard error alone and omits multiplying by the 95 percent critical value z* = 1.96.',
      '0.0509 multiplies the standard error by z* = 1.645, the 90 percent critical value; a 95 percent interval needs z* = 1.96, so this margin of error is too small.',
      '0.0798 multiplies the standard error by z* = 2.576, the 99 percent critical value; the requested 95 percent level uses z* = 1.96, so this interval is wider than needed.',
    ],
    mathCheck: () => {
      const se = Math.sqrt((0.6 * 0.4) / 250);
      const me = 1.96 * se;
      assertClose(se, 0.0309839, 1e-5, 'u3-3.3 se');
      assertClose(me, 0.060728, 1e-4, 'u3-3.3 me');
    },
  },
  // 3.3 transfer (mathCheck #23)
  {
    topicId: '3.3',
    slice: 'transfer',
    practiceId: '3.D',
    cognitiveProcess: 'Determine minimum sample size for a target margin of error',
    prompt: 'A consumer agency wants a 95 percent confidence interval (z* = 1.96) for the proportion of households with smart thermostats with a margin of error no larger than 0.04, using no prior estimate of p (conservative p* = 0.50). What is the minimum sample size required?',
    choices: [
      '601 households, rounding 600.25 up to the next integer.',
      '600 households, rounding 600.25 down to the nearest integer.',
      '423 households, using z* = 1.645 instead of z* = 1.96.',
      '1,068 households, targeting a 0.03 margin of error instead.',
    ],
    answerIndex: 0,
    rationale: 'Solving 1.96 * sqrt(0.25 / n) <= 0.04 gives n >= (1.96 / 0.04)^2 * 0.25 = 49^2 * 0.25 = 2,401 * 0.25 = 600.25. To guarantee the margin of error does not exceed 0.04, always round up to n = 601 households.',
    choiceRationales: [
      'Best answer. n >= (1.96/0.04)^2 * 0.25 = 600.25, which must be rounded up to 601 to keep ME <= 0.04.',
      'At n = 600 the margin of error is about 0.040008, just above the 0.04 limit; when a sample size must guarantee a maximum error, rounding down leaves the requirement unmet.',
      '423 uses z* = 1.645, the 90 percent critical value; the stated 95 percent confidence requires z* = 1.96, and a larger critical value calls for a larger sample.',
      '1,068 is the sample size for a 0.03 margin of error; a smaller margin requires a larger sample, so this value answers a stricter requirement than the stated 0.04 bound.',
    ],
    mathCheck: () => {
      const nExact = ((1.96 / 0.04) ** 2) * 0.25;
      assertClose(nExact, 600.25, 1e-6, 'u3-3.3 nExact');
      assertClose(Math.ceil(nExact), 601, 1e-9, 'u3-3.3 nCeil');
    },
  },
  // 3.4 transfer
  {
    topicId: '3.4',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'Evaluate a claim using a one-sample proportion confidence interval',
    prompt: 'A 95 percent confidence interval for the proportion of city voters supporting a library levy is (0.47, 0.55). A council member claims the interval proves a majority (> 0.50) of voters support the levy. Is this claim justified?',
    choices: [
      'No; plausible values below 0.50 such as 0.48 lie inside the interval.',
      'Yes; the midpoint 0.51 exceeds 0.50, confirming majority support.',
      'Yes; more than half the interval width lies above the 0.50 mark.',
      'No; the interval proves strictly fewer than 50 percent support it.',
    ],
    answerIndex: 0,
    rationale: 'A confidence interval supplies a range of plausible values for the true parameter p. Because values at or below 0.50 (from 0.47 to 0.50) lie inside (0.47, 0.55), the data do not provide convincing evidence of a majority above 0.50.',
    choiceRationales: [
      'Best answer. Values like 0.47 to 0.50 remain plausible within the interval, so majority support is not convincingly established.',
      'The midpoint 0.51 is only the point estimate; a claim about p must account for sampling variability, which is exactly what the full interval (0.47, 0.55) expresses.',
      'Having more interval width above 0.50 does not eliminate 0.50 or lower values as plausible population proportions.',
      'Because values up to 0.55 are also plausible, the interval does not prove support is below 50 percent either.',
    ],
  },
  // 3.5 depth
  {
    topicId: '3.5',
    slice: 'depth',
    practiceId: '1.F',
    cognitiveProcess: 'State null and alternative hypotheses about a population proportion',
    prompt: 'Historically, 18 percent of online orders at a bookstore include gift wrapping. After redesigning the checkout page, managers want to test whether the true gift-wrapping proportion p has increased. What are the proper hypotheses?',
    choices: [
      'H0: p = 0.18 versus Ha: p > 0.18, where p is the true proportion.',
      'H0: p-hat = 0.18 versus Ha: p-hat > 0.18 for the sample orders.',
      'H0: p = 0.18 versus Ha: p != 0.18, regardless of direction.',
      'H0: p > 0.18 versus Ha: p = 0.18 to test for an increase.',
    ],
    answerIndex: 0,
    rationale: 'Hypotheses always refer to the population parameter p (never the sample statistic p-hat), the null always asserts equality (H0: p = 0.18), and testing specifically for an increase requires the one-sided upper alternative Ha: p > 0.18.',
    choiceRationales: [
      'Best answer. Hypotheses specify population parameter p with equality in H0 and a right-tailed Ha for an increase.',
      'Hypotheses are never written about the sample proportion p-hat, which is directly observed from the sample.',
      'A two-sided alternative tests for any change in either direction rather than the stated directional claim of an increase.',
      'The null hypothesis must carry the equality statement (= 0.18), while the claim of increase belongs in Ha.',
    ],
  },
  // 3.6 depth
  {
    topicId: '3.6',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'Interpret a p-value in context without common misconceptions',
    prompt: 'Testing H0: p = 0.30 vs. Ha: p > 0.30 for the proportion of defective rivets from a supplier yields p-hat = 0.35 and p-value = 0.018. Which statement correctly interprets this p-value?',
    choices: [
      'Assuming p = 0.30, the chance of p-hat >= 0.35 by chance is 0.018.',
      'There is a 0.018 probability that the null hypothesis p = 0.30 is true.',
      'There is a 98.2 percent chance that the true defect rate is 0.35.',
      'Only 1.8 percent of all supplier rivets are defective in this batch.',
    ],
    answerIndex: 0,
    rationale: 'A p-value is a conditional probability computed assuming H0 is true: if the true defect proportion really were 0.30, the probability of observing a sample proportion of 0.35 or larger purely from random sampling variation is 0.018.',
    choiceRationales: [
      'Best answer. The p-value measures how likely p-hat >= 0.35 is under random sampling if H0: p = 0.30 holds.',
      'A p-value is calculated assuming H0 is true, so it cannot be the probability that H0 is true; it describes how surprising the data would be if p really were 0.30.',
      '1 minus the p-value does not equal the probability that the population proportion equals the sample statistic 0.35.',
      '0.018 is a tail probability from the sampling distribution of p-hat, not a defect rate; the sample defect proportion here is 0.35, and the p-value says nothing directly about the true rate.',
    ],
  },
  // 3.7 transfer (mathCheck #24)
  {
    topicId: '3.7',
    slice: 'transfer',
    practiceId: '3.E',
    cognitiveProcess: 'Calculate test statistic and two-sided p-value for a 1-proportion z-test',
    prompt: 'A coin-minting inspector tests H0: p = 0.50 vs. Ha: p != 0.50 by flipping a test coin 100 times and observing 60 heads (p-hat = 0.60). What are the test statistic z and approximate two-sided p-value?',
    choices: [
      'z = 2.00 and two-sided p-value = 0.0455; reject H0 at alpha = 0.05.',
      'z = 2.00 and two-sided p-value = 0.0228; reject H0 at alpha = 0.05.',
      'z = 2.04 and two-sided p-value = 0.0412; using p-hat in the SE.',
      'z = 1.00 and two-sided p-value = 0.3173; fail to reject at 0.05.',
    ],
    answerIndex: 0,
    rationale: 'Under H0: p0 = 0.50, the null standard error is sqrt(0.50 * 0.50 / 100) = 0.05. The test statistic is z = (0.60 - 0.50) / 0.05 = 2.00. For a two-sided test, p-value = 2 * P(Z >= 2.00) = 2(0.02275) = 0.0455 < 0.05, so reject H0.',
    choiceRationales: [
      'Best answer. Null SE = 0.05 yields z = 2.00, and doubling the 0.02275 tail gives two-sided p-value = 0.0455 < 0.05.',
      '0.0228 is only the one-sided upper tail and forgets to double the tail area for the two-sided alternative p != 0.50.',
      'Using p-hat = 0.60 in the denominator belongs to confidence intervals; significance tests use p0 = 0.50 under H0.',
      'z = 1.00 uses a standard error of 0.10, twice the null value sqrt(0.50 x 0.50 / 100) = 0.05; overstating the SE halves z and makes strong evidence look weak.',
    ],
    mathCheck: () => {
      const se0 = Math.sqrt((0.5 * 0.5) / 100);
      const z = (0.6 - 0.5) / se0;
      const pVal = 2 * (1 - normCdf(z));
      assertClose(z, 2.0, 1e-9, 'u3-3.7 z');
      assertClose(pVal, 0.0455, 1e-4, 'u3-3.7 pval');
    },
  },
  // 3.8 transfer (mathCheck #25)
  {
    topicId: '3.8',
    slice: 'transfer',
    practiceId: '4.A',
    cognitiveProcess: 'Relate significance level, Type II error probability, and statistical power',
    prompt: 'For a specific true proportion p_a = 0.62, a hypothesis test at alpha = 0.05 has Type II error probability beta = 0.18. What is the power of the test at p_a = 0.62, and how does increasing sample size n affect power?',
    choices: [
      'Power is 0.82, and increasing sample size n increases power.',
      'Power is 0.95, and increasing sample size n decreases power.',
      'Power is 0.13, and increasing sample size n leaves power fixed.',
      'Power is 0.82, and lowering alpha from 0.05 to 0.01 raises power.',
    ],
    answerIndex: 0,
    rationale: 'Power equals 1 - beta = 1 - 0.18 = 0.82, the probability of correctly rejecting H0 when p = 0.62. Increasing sample size n shrinks the standard error, separating the null and alternative distributions and raising power.',
    choiceRationales: [
      'Best answer. Power = 1 - beta = 0.82, and larger sample sizes reduce SE and make true effects easier to detect.',
      '0.95 equals 1 - alpha (not 1 - beta), and larger samples increase rather than decrease statistical power.',
      '0.13 = 0.18 - 0.05 mixes the two error probabilities, but power is defined from beta alone as 1 - beta; sample size also matters, since it controls how precisely a test can detect a real difference.',
      'Power = 1 - beta = 0.82 here, but lowering alpha from 0.05 to 0.01 makes rejection harder, which raises beta and lowers power; a stricter level trades fewer Type I errors for more Type II errors.',
    ],
    mathCheck: () => {
      assertClose(1 - 0.18, 0.82, 1e-9, 'u3-3.8 power');
    },
  },
  // 3.9 depth (mathCheck #26)
  {
    topicId: '3.9',
    slice: 'depth',
    practiceId: '3.C',
    cognitiveProcess: 'Compute the SD of the sampling distribution of p-hat1 - p-hat2',
    prompt: 'Independent random samples of n1 = 100 urban voters (true p1 = 0.60) and n2 = 200 rural voters (true p2 = 0.40) are surveyed. What is the standard deviation of the sampling distribution of p-hat1 - p-hat2?',
    choices: [
      'Approximately 0.060, found as sqrt(0.24/100 + 0.24/200).',
      'Approximately 0.035, found by subtracting the two variances.',
      'Approximately 0.084, found by adding the two individual SDs.',
      'Approximately 0.0036, found as the sum of the two variances.',
    ],
    answerIndex: 0,
    rationale: 'For independent samples, the variance of p-hat1 - p-hat2 is the sum of the two variances: (0.60)(0.40)/100 + (0.40)(0.60)/200 = 0.0024 + 0.0012 = 0.0036. Taking the square root gives SD = sqrt(0.0036) = 0.060.',
    choiceRationales: [
      'Best answer. Adding variances gives 0.0024 + 0.0012 = 0.0036, whose square root is exactly 0.060.',
      '0.035 is sqrt(0.0024 - 0.0012), but the variability of a difference grows rather than shrinks: each independent sample adds its own random error, so the two variances must be added.',
      '0.084 = 0.049 + 0.035 adds the standard deviations directly; independent random errors combine through their variances, so the SDs are squared, added, and then square-rooted.',
      '0.0036 is the variance of the difference; taking the square root yields the standard deviation of 0.060.',
    ],
    mathCheck: () => {
      const sd = Math.sqrt((0.6 * 0.4) / 100 + (0.4 * 0.6) / 200);
      assertClose(sd, 0.06, 1e-9, 'u3-3.9 sd diff');
    },
  },
  // 3.10 transfer (mathCheck #27)
  {
    topicId: '3.10',
    slice: 'transfer',
    practiceId: '4.C',
    cognitiveProcess: 'Construct a two-proportion z-interval from two independent samples',
    prompt: 'In an A/B test, Website A converted 90 of 200 visitors (p-hat_A = 0.45) and Website B converted 70 of 200 visitors (p-hat_B = 0.35). What is the 95 percent confidence interval (z* = 1.96) for p_A - p_B?',
    choices: [
      '0.10 plus or minus 0.0955, or (0.0045, 0.1955).',
      '0.10 plus or minus 0.0487, or (0.0513, 0.1487).',
      '0.10 plus or minus 0.0802, or (0.0198, 0.1802).',
      '0.10 plus or minus 0.1255, or (-0.0255, 0.2255).',
    ],
    answerIndex: 0,
    rationale: 'The unpooled standard error is SE = sqrt(0.45*0.55/200 + 0.35*0.65/200) = sqrt(0.0012375 + 0.0011375) = sqrt(0.002375) = 0.048734. Multiplying by 1.96 gives ME = 0.09552, so the 95 percent CI is (0.0045, 0.1955).',
    choiceRationales: [
      'Best answer. SE = 0.04873 and ME = 1.96 * 0.04873 = 0.0955, yielding (0.0045, 0.1955).',
      '0.0487 is the standard error alone without multiplying by z* = 1.96 for a 95 percent confidence level.',
      '0.0802 multiplies the standard error by z* = 1.645, the critical value for 90 percent confidence; a 95 percent interval needs the larger critical value 1.96 to capture p_A - p_B more often.',
      '0.1255 multiplies the standard error by z* = 2.576, the critical value for 99 percent confidence; the stated 95 percent level calls for z* = 1.96, which gives a narrower interval.',
    ],
    mathCheck: () => {
      const se = Math.sqrt((0.45 * 0.55) / 200 + (0.35 * 0.65) / 200);
      const me = 1.96 * se;
      assertClose(se, 0.048734, 1e-5, 'u3-3.10 se');
      assertClose(me, 0.095519, 1e-4, 'u3-3.10 me');
    },
  },
  // 3.11 transfer
  {
    topicId: '3.11',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'Justify a two-proportion comparison from a confidence interval',
    prompt: 'A 90 percent confidence interval for p_morning - p_evening (difference in on-time train proportions) is (-0.015, 0.068). What conclusion is best supported about the difference between morning and evening on-time rates?',
    choices: [
      'No convincing evidence of a difference because 0 lies in the interval.',
      'Convincing evidence that morning trains outperform evening trains.',
      'Convincing evidence that morning and evening rates are identical.',
      'A 90 percent probability that the true difference equals 0.0265.',
    ],
    answerIndex: 0,
    rationale: 'Because 0 falls inside (-0.015, 0.068), zero difference between morning and evening on-time proportions is a plausible value, so there is not convincing evidence at the 0.10 two-sided level that the two true proportions differ.',
    choiceRationales: [
      'Best answer. Including 0 means no difference is plausible, so we lack convincing evidence that p_morning != p_evening.',
      'Negative values down to -0.015 are also plausible, ruling out convincing evidence that morning rates are higher.',
      'Failing to rule out 0 does not prove the true difference equals 0; values up to 0.068 remain plausible.',
      'Confidence refers to the long-run capture rate of the method, not the probability that a fixed parameter equals the midpoint.',
    ],
  },
  // 3.12 depth
  {
    topicId: '3.12',
    slice: 'depth',
    practiceId: '1.F',
    cognitiveProcess: 'Explain why a two-proportion z-test uses a pooled proportion p_c',
    prompt: 'When performing a two-sample z-test for H0: p1 = p2, why does the standard error formula use the combined (pooled) proportion p_c = (x1 + x2) / (n1 + n2) instead of separate p-hat1 and p-hat2?',
    choices: [
      'Under H0: p1 = p2, pooling best estimates the common proportion.',
      'Pooling guarantees that both sample sizes n1 and n2 are equal.',
      'Pooling is required whenever a confidence interval is constructed.',
      'Pooling ensures the test statistic z is always strictly positive.',
    ],
    answerIndex: 0,
    rationale: 'A significance test assumes H0 is true—that both populations share one common proportion p. Combining all successes across both samples yields p_c, the best single estimate of that shared null proportion for computing the null standard error.',
    choiceRationales: [
      'Best answer. Under H0, both populations share a single true p, so combining both samples gives the best estimate p_c.',
      'Pooling combines the successes and trials from both samples into one estimate of p; it works with equal or unequal sample sizes and never changes n1 or n2.',
      'Confidence intervals do not assume p1 = p2, so two-proportion confidence intervals use unpooled p-hat1 and p-hat2.',
      'The sign of z comes from the numerator p-hat1 - p-hat2, which can be negative; the pooled proportion appears only in the standard error, which is positive whether or not pooling is used.',
    ],
  },
  // 3.13 transfer (mathCheck #28)
  {
    topicId: '3.13',
    slice: 'transfer',
    practiceId: '3.E',
    cognitiveProcess: 'Compute pooled proportion and z-statistic in a two-proportion z-test',
    prompt: 'In an experiment, 60 of 100 subjects using App X completed a daily goal, compared with 40 of 100 subjects using App Y. For testing H0: p_X = p_Y vs. Ha: p_X != p_Y, what are the pooled proportion p_c and test statistic z?',
    choices: [
      'p_c = 0.50 and z = 2.83, giving p-value = 0.0047.',
      'p_c = 0.50 and z = 2.00, giving p-value = 0.0455.',
      'p_c = 0.60 and z = 2.89, using only App X proportion.',
      'p_c = 0.50 and z = 1.41, dividing by 2 instead of sqrt(2).',
    ],
    answerIndex: 0,
    rationale: 'Pooling gives p_c = (60 + 40) / (100 + 100) = 100 / 200 = 0.50. The pooled standard error is sqrt(0.50 * 0.50 * (1/100 + 1/100)) = sqrt(0.005) = 0.07071, so z = (0.60 - 0.40) / 0.07071 = 2.828, giving two-sided p-value = 0.0047.',
    choiceRationales: [
      'Best answer. p_c = 0.50 yields pooled SE = sqrt(0.005) = 0.07071 and z = 0.20 / 0.07071 = 2.83 (p = 0.0047).',
      'z = 2.00 uses SE = 0.10, which incorrectly adds the standard errors instead of adding the variances.',
      '0.60 is App X\'s own success rate; under H0 both apps share one proportion, so the pooled estimate must combine the successes and trials from both groups, (60 + 40) / 200.',
      '1.41 is exactly half the correct statistic, which means the standard error used was twice as large as it should be; the pooled SE is sqrt(p_c(1 - p_c)(1/100 + 1/100)), with no extra factors.',
    ],
    mathCheck: () => {
      const pc = (60 + 40) / 200;
      const se = Math.sqrt(pc * (1 - pc) * (1 / 100 + 1 / 100));
      const z = (0.6 - 0.4) / se;
      const pVal = 2 * (1 - normCdf(z));
      assertClose(pc, 0.5, 1e-9, 'u3-3.13 pc');
      assertClose(z, 2.8284, 1e-3, 'u3-3.13 z');
      assertClose(pVal, 0.00468, 1e-4, 'u3-3.13 pval');
    },
  },
  // 3.14 depth
  {
    topicId: '3.14',
    slice: 'depth',
    practiceId: '1.E',
    cognitiveProcess: 'Distinguish chi-square test of homogeneity from test of independence',
    prompt: 'A sociologist draws ONE random sample of 500 adults nationwide and classifies each respondent by both age bracket (3 levels) and primary news source (4 levels). Which chi-square test and degrees of freedom apply?',
    choices: [
      'Chi-square test for independence with df = (3 - 1)(4 - 1) = 6.',
      'Chi-square test for homogeneity with df = (3 - 1)(4 - 1) = 6.',
      'Chi-square test for independence with df = 12 - 1 = 11.',
      'Chi-square goodness-of-fit test with df = 4 - 1 = 3.',
    ],
    answerIndex: 0,
    rationale: 'Sampling a single population once and recording two categorical variables on each individual calls for a chi-square test for independence. With r = 3 rows and c = 4 columns, degrees of freedom equal (r - 1)(c - 1) = (2)(3) = 6.',
    choiceRationales: [
      'Best answer. One sample measured on two categorical variables requires a chi-square test for independence with df = (3-1)(4-1) = 6.',
      'A chi-square test for homogeneity requires separate independent samples from distinct populations (or randomized treatment groups).',
      'df = rc - 1 = 11 applies to goodness-of-fit across 12 single-variable categories, not a 3 x 4 contingency table.',
      'Goodness-of-fit compares one categorical variable with hypothesized proportions, but this study records two variables on each adult and asks whether they are associated, so it would ignore one variable.',
    ],
  },
  // 3.15 transfer (mathCheck #29)
  {
    topicId: '3.15',
    slice: 'transfer',
    practiceId: '3.E',
    cognitiveProcess: 'Compute expected cell count and chi-square cell contribution',
    prompt: 'In a 2 x 3 chi-square test of homogeneity with 300 total observations, the Row 1 total is 120, the Column 2 total is 75, and the observed count in Row 1, Column 2 is 42. What are the expected count and chi-square contribution for this cell?',
    choices: [
      'Expected count 30 and chi-square contribution 4.80.',
      'Expected count 30 and chi-square contribution 0.40.',
      'Expected count 36 and chi-square contribution 1.00.',
      'Expected count 30 and chi-square contribution 3.43.',
    ],
    answerIndex: 0,
    rationale: 'The expected cell count under H0 is E = (row total x column total) / grand total = (120 x 75) / 300 = 9,000 / 300 = 30. Its chi-square contribution is (O - E)^2 / E = (42 - 30)^2 / 30 = 144 / 30 = 4.80.',
    choiceRationales: [
      'Best answer. E = (120 * 75)/300 = 30, and the cell contribution is (42 - 30)^2 / 30 = 144 / 30 = 4.80.',
      '0.40 = (42 - 30) / 30 leaves the difference unsquared; chi-square contributions use (O - E)^2 / E so that deviations in either direction add up instead of canceling.',
      '36 is not the expected count: under H0 a cell\'s expected count is (row total x column total) / grand total, which here is 9,000 / 300; the contribution then follows from that value.',
      '3.43 = 144 / 42 divides the squared deviation by the observed count; each chi-square contribution is scaled by the expected count E, the count predicted under the null hypothesis.',
    ],
    mathCheck: () => {
      const e = (120 * 75) / 300;
      const contrib = ((42 - e) ** 2) / e;
      assertClose(e, 30, 1e-9, 'u3-3.15 expected');
      assertClose(contrib, 4.8, 1e-9, 'u3-3.15 contrib');
    },
  },
];

module.exports = {
  WAVE7_UNIT1_ITEMS,
  WAVE7_UNIT2_ITEMS,
  WAVE7_UNIT3_ITEMS,
};
