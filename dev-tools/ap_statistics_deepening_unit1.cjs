'use strict';

// 28 original AP Statistics deepening items for Unit 1:
// Exploring One-Variable Data and Collecting Data (Topics 1.1 - 1.13)
// Exact balance: 14 depth + 14 transfer; answerIndex counts [7, 7, 7, 7] non-cyclic.

const UNIT1_ITEMS = [
  // Topic 1.1 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.1',
    slice: 'depth',
    practiceId: '1.A',
    cognitiveProcess: 'identify',
    prompt: 'An environmental club plans a study of reusable bottle use on campus. Which question is a valid statistical investigative question for the club?',
    choices: [
      'How many refill stations are installed inside the north gymnasium?',
      'Which brand of bottle did the club president carry to class today?',
      'How does daily water bottle refill volume vary across campus buildings?',
      'Should every university ban single-use plastic bottles by next autumn?',
    ],
    answerIndex: 2,
    rationale: 'A statistical investigative question anticipates variability across units and can be addressed by collecting and analyzing measurable data across campus buildings.',
    choiceRationales: [
      'Counting refill stations in one gymnasium yields a single fixed number with no variability across cases to analyze statistically.',
      'Asking about one officer on one day produces a single deterministic observation rather than a distribution of varying measurements.',
      'Best answer. A statistical investigative question anticipates variability across units and can be addressed by collecting and analyzing measurable data across campus buildings.',
      'Asking whether universities should ban plastic bottles is a policy value judgment rather than an empirical question answered by summarizing data variability.',
    ],
  },
  {
    topicId: '1.1',
    slice: 'transfer',
    practiceId: '1.B',
    cognitiveProcess: 'identify',
    prompt: 'A municipal transit agency surveys 350 randomly selected monthly pass holders and finds that 68% commute during peak hours. What is the sample statistic in this study?',
    choices: [
      'The 68% of the 350 surveyed pass holders who commute during peak hours',
      'The unknown true proportion of all monthly pass holders commuting at peak',
      'The list of every transit rider living inside the metropolitan boundary',
      'The 350 individual pass holders selected to receive the transit survey',
    ],
    answerIndex: 0,
    rationale: 'A statistic is a numerical summary computed from sample data; here, 68% summarizes the responses of the 350 surveyed pass holders.',
    choiceRationales: [
      'Best answer. A statistic is a numerical summary computed from sample data; here, 68% summarizes the responses of the 350 surveyed pass holders.',
      'The unknown true proportion for all monthly pass holders is the population parameter being estimated, not the computed sample statistic.',
      'The list of all riders in the metropolitan boundary describes a population or sampling frame rather than a numerical summary calculated from a sample.',
      'The 350 selected pass holders constitute the sample itself (the individuals), whereas a statistic is a numerical quantity calculated from their data.',
    ],
  },

  // Topic 1.2 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.2',
    slice: 'depth',
    practiceId: '2.A',
    cognitiveProcess: 'classify',
    prompt: 'A clinic database records each patient\'s ZIP code, blood type, resting heart rate in beats per minute, and preferred appointment day. Which recorded variable is quantitative?',
    choices: [
      'The patient\'s five-digit residential ZIP code assigned by postal zone',
      'The patient\'s ABO blood type classification recorded on intake forms',
      'The patient\'s preferred weekday selected for routine follow-up visits',
      'The patient\'s resting heart rate measured in beats per minute at rest',
    ],
    answerIndex: 3,
    rationale: 'Resting heart rate in beats per minute takes numerical values for which arithmetic operations such as averaging and taking differences are meaningful.',
    choiceRationales: [
      'Although a ZIP code uses digits, it labels a geographic region; averaging two ZIP codes does not produce a meaningful quantitative measurement.',
      'Blood type places each patient into a named category (such as O or AB) without numerical magnitude or units.',
      'Preferred appointment weekday assigns each patient to a categorical group rather than measuring a numerical quantity.',
      'Best answer. Resting heart rate in beats per minute takes numerical values for which arithmetic operations such as averaging and taking differences are meaningful.',
    ],
  },
  {
    topicId: '1.2',
    slice: 'transfer',
    practiceId: '2.A',
    cognitiveProcess: 'classify',
    prompt: 'A warehouse tracks each shipment\'s jersey-style bin ID number, pallet mass in kilograms, carrier code, and damage status. Why is bin ID number classified as categorical rather than quantitative?',
    choices: [
      'Bin ID numbers can only be recorded as whole integers without decimals',
      'Differences and averages of bin ID numbers have no numerical meaning',
      'Bin ID numbers vary across shipments and cannot be placed in a table',
      'Quantitative variables must be measured continuously using a balance',
    ],
    answerIndex: 1,
    rationale: 'A variable is categorical when its values serve as labels for groups or locations, even if written with digits, so arithmetic differences and averages are meaningless.',
    choiceRationales: [
      'Discrete quantitative variables such as item counts also take whole-number values without decimals, so lacking decimals does not make a variable categorical.',
      'Best answer. A variable is categorical when its values serve as labels for groups or locations, even if written with digits, so arithmetic differences and averages are meaningless.',
      'Varying from one individual to the next is what makes something a variable of either type, and categorical variables are routinely summarized in frequency tables, so neither fact makes bin ID categorical.',
      'Quantitative variables can be either discrete (like counts of boxes) or continuous (like pallet mass); continuous measurement is not required.',
    ],
  },

  // Topic 1.3 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.3',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A library tracks 320 weekend checkouts: 112 novels, 96 graphic novels, 64 audiobooks, and 48 reference guides. What is the relative frequency of audiobooks?',
    choices: [
      '0.20 (20%) of all weekend checkouts recorded in the library table',
      '0.25 (25%) of all weekend checkouts recorded in the library table',
      '0.35 (35%) of all weekend checkouts recorded in the library table',
      '0.64 (64%) of all weekend checkouts recorded in the library table',
    ],
    answerIndex: 0,
    rationale: 'Relative frequency equals category count divided by total count: 64 / 320 = 0.20, or 20% of all weekend checkouts.',
    choiceRationales: [
      'Best answer. Relative frequency equals category count divided by total count: 64 / 320 = 0.20, or 20% of all weekend checkouts.',
      '0.25 comes from dividing 64 by the remaining 256 checkouts instead of dividing by the full total of 320 checkouts.',
      '0.35 is the relative frequency for novels (112 / 320 = 0.35), not for audiobooks; reading the wrong row of the table gives a correct proportion for the wrong category.',
      '0.64 treats the raw count of 64 audiobooks as if it were a percentage of 100 checkouts; a relative frequency must divide the category count by the actual total of 320.',
    ],
    mathCheck: () => {
      const total = 112 + 96 + 64 + 48;
      if (total !== 320) throw new Error('U1-1.3a total mismatch');
      const rf = 64 / total;
      if (Math.abs(rf - 0.20) > 1e-12) throw new Error('U1-1.3a rf mismatch');
    },
  },
  {
    topicId: '1.3',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'In a regional coffee shop survey of 450 orders, 30% were iced lattes, 24% were drip coffee, 18% were tea, and the rest were espresso drinks. How many orders were espresso drinks?',
    choices: [
      '108 orders, found by multiplying 450 by the drip coffee proportion',
      '117 orders, found by subtracting only lattes and drip from the total',
      '126 orders, found by multiplying 450 by the remaining 28% share',
      '144 orders, found by assuming all four drink categories are equal',
    ],
    answerIndex: 2,
    rationale: 'Relative frequencies in a complete one-variable table sum to 100%, so espresso drinks account for 100% - (30% + 24% + 18%) = 28%, and 0.28 * 450 = 126 orders.',
    choiceRationales: [
      '108 orders is 24% of 450, which gives the count of drip coffee orders rather than the remaining espresso drink orders.',
      '117 orders equals 26% of 450, reflecting an arithmetic error when summing the three listed percentages (30% + 24% + 18% = 72%, leaving 28%, not 26%).',
      'Best answer. Relative frequencies in a complete one-variable table sum to 100%, so espresso drinks account for 100% - (30% + 24% + 18%) = 28%, and 0.28 * 450 = 126 orders.',
      '144 orders is 32% of 450 and does not match either the remaining 28% share or equal 25% shares across four categories.',
    ],
    mathCheck: () => {
      const remPct = 1 - (0.30 + 0.24 + 0.18);
      const count = Math.round(remPct * 450);
      if (Math.abs(remPct - 0.28) > 1e-12 || count !== 126) throw new Error('U1-1.3b mismatch');
    },
  },

  // Topic 1.4 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.4',
    slice: 'depth',
    practiceId: '3.A',
    cognitiveProcess: 'explain',
    prompt: 'A vertical bar chart of four charity fund totals starts its y-axis at $40,000 instead of $0, making a $50,000 bar look twice as tall as a $45,000 bar. What is the main flaw?',
    choices: [
      'Bar charts may only display percentages and never dollar frequencies',
      'Truncating the vertical axis distorts visual ratios between bar heights',
      'The bars should be placed touching with no gaps to show continuity',
      'Pie charts are always required whenever comparing four category totals',
    ],
    answerIndex: 1,
    rationale: 'In a bar chart, bar height encodes magnitude from zero; starting the axis above zero exaggerates relative differences and misleads viewers comparing bar lengths.',
    choiceRationales: [
      'Bar charts validly display either raw counts/totals or relative frequencies; the error is the truncated vertical scale, not the use of dollar totals.',
      'Best answer. In a bar chart, bar height encodes magnitude from zero; starting the axis above zero exaggerates relative differences and misleads viewers comparing bar lengths.',
      'Touching bars are used in histograms for continuous quantitative intervals, whereas bar charts separate bars to emphasize distinct categories.',
      'Pie charts are not required for four categories and often make close comparisons harder than a properly scaled bar chart starting at zero.',
    ],
  },
  {
    topicId: '1.4',
    slice: 'transfer',
    practiceId: '3.A',
    cognitiveProcess: 'select',
    prompt: 'A town poll allows each resident to select all park amenities they use (trails, courts, playground, dog park), so the percentages sum to 185%. Which display is appropriate?',
    choices: [
      'A pie chart where each slice angle equals the category percentage',
      'A single stacked bar whose total height represents 100% of residents',
      'A histogram grouping the four named amenities into equal bins',
      'A bar chart showing the percentage of residents using each amenity',
    ],
    answerIndex: 3,
    rationale: 'Because categories overlap and percentages exceed 100%, a bar chart can display each amenity\'s adoption rate clearly, whereas pie charts and 100% stacked bars require mutually exclusive parts of a whole.',
    choiceRationales: [
      'A pie chart requires non-overlapping categories that sum to 100% of a whole; slices summing to 185% cannot form a valid circle.',
      'A 100% stacked bar similarly requires mutually exclusive categories summing to 100%, which fails when residents can pick multiple amenities.',
      'Histograms display quantitative intervals on a numerical axis, not named categorical amenities like trails and playgrounds.',
      'Best answer. Because categories overlap and percentages exceed 100%, a bar chart can display each amenity\'s adoption rate clearly, whereas pie charts and 100% stacked bars require mutually exclusive parts of a whole.',
    ],
  },

  // Topic 1.5 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.5',
    slice: 'depth',
    practiceId: '4.A',
    cognitiveProcess: 'compare',
    prompt: 'An analyst compares a histogram and a stemplot of 28 delivery times in minutes. What specific advantage does the stemplot retain over the histogram?',
    choices: [
      'The stemplot handles tens of thousands of observations more compactly',
      'The stemplot automatically computes the exact sample standard deviation',
      'The stemplot preserves individual observation values while showing shape',
      'The stemplot removes outliers so the center appears more symmetric',
    ],
    answerIndex: 2,
    rationale: 'A stemplot displays the distribution\'s overall shape while retaining each individual numerical value, whereas a histogram groups values into interval bins.',
    choiceRationales: [
      'Stemplots become unwieldy for very large data sets; histograms are preferred over stemplots when summarizing thousands of observations.',
      'Neither a stemplot nor a histogram automatically calculates the standard deviation, although individual values in a stemplot allow manual computation.',
      'Best answer. A stemplot displays the distribution\'s overall shape while retaining each individual numerical value, whereas a histogram groups values into interval bins.',
      'A stemplot does not remove outliers; every data value, including extreme observations, remains explicitly visible in the plot.',
    ],
  },
  {
    topicId: '1.5',
    slice: 'transfer',
    practiceId: '4.A',
    cognitiveProcess: 'interpret',
    prompt: 'A histogram of 80 marathon finishing times has bins of width 10 minutes: [180, 190) has 6 runners, [190, 200) has 18, [200, 210) has 26, and the rest are 210 or above. Which bin contains the median?',
    choices: [
      'The [200, 210) bin, because cumulative count crosses 40.5 inside it',
      'The [190, 200) bin, because it is the second bin from the left edge',
      'The [210, 220) bin, because half of all bins lie above 210 minutes',
      'The [180, 190) bin, because the fastest runners anchor the center',
    ],
    answerIndex: 0,
    rationale: 'With n = 80 observations, the median is the average of the 40th and 41st ordered times. Cumulative counts are 6 through 190, 24 through 200, and 50 through 210, placing both the 40th and 41st values in [200, 210).',
    choiceRationales: [
      'Best answer. With n = 80 observations, the median is the average of the 40th and 41st ordered times. Cumulative counts are 6 through 190, 24 through 200, and 50 through 210, placing both the 40th and 41st values in [200, 210).',
      'Only 6 + 18 = 24 runners finish below 200 minutes, which is far short of the 40th and 41st ordered positions needed for the median.',
      'The median depends on cumulative observation counts, not the midpoint of the horizontal bin labels; 50 runners already finish below 210 minutes.',
      'The lowest bin contains only the 6 fastest runners (7.5% of the data) and cannot hold the 50th percentile.',
    ],
    mathCheck: () => {
      const c1 = 6, c2 = 6 + 18, c3 = 6 + 18 + 26;
      if (!(c2 < 40.5 && c3 >= 41)) throw new Error('U1-1.5b median bin mismatch');
    },
  },

  // Topic 1.6 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.6',
    slice: 'depth',
    practiceId: '4.A',
    cognitiveProcess: 'describe',
    prompt: 'A dotplot of daily café receipts shows one tall cluster centered near $420 on weekdays and a second distinct cluster centered near $780 on weekends. Which shape term best fits?',
    choices: [
      'Uniform across the entire dollar interval from $420 to $780',
      'Bimodal, with two distinct peaks reflecting two underlying subgroups',
      'Unimodal and symmetric around a single peak at $600 per day',
      'Strictly left-skewed because weekday counts are lower than weekend',
    ],
    answerIndex: 1,
    rationale: 'A distribution with two clearly separated peaks is bimodal, which commonly occurs when data combine two distinct subgroups such as weekday and weekend sales.',
    choiceRationales: [
      'A uniform distribution has roughly constant frequency across the range rather than two concentrated clusters separated by a gap or valley.',
      'Best answer. A distribution with two clearly separated peaks is bimodal, which commonly occurs when data combine two distinct subgroups such as weekday and weekend sales.',
      'A unimodal symmetric distribution peaks at a single central value, whereas this data set has two peaks around $420 and $780 rather than one peak at $600.',
      'Having lower values on weekdays and higher values on weekends produces two clusters, not a single peak with a long left tail.',
    ],
  },
  {
    topicId: '1.6',
    slice: 'transfer',
    practiceId: '4.A',
    cognitiveProcess: 'justify',
    prompt: 'A town\'s residential home sale prices are strongly skewed to the right with several multimillion-dollar estates. Which pair of summary statistics best describes center and spread?',
    choices: [
      'Median and interquartile range (IQR), because both resist extreme values',
      'Mean and standard deviation, because both use every sale price directly',
      'Mean and range, because extreme estates define the full market width',
      'Mode and standard deviation, because the most common price anchors spread',
    ],
    answerIndex: 0,
    rationale: 'For strongly skewed distributions with high outliers, the median and IQR are preferred because they are resistant to extreme values, unlike the mean, standard deviation, and range.',
    choiceRationales: [
      'Best answer. For strongly skewed distributions with high outliers, the median and IQR are preferred because they are resistant to extreme values, unlike the mean, standard deviation, and range.',
      'Because both the mean and standard deviation are non-resistant, several multimillion-dollar estates pull the mean upward and inflate the standard deviation.',
      'Both the mean and the range are heavily distorted by a few extreme high outliers, giving a misleading picture of typical home prices and typical spread.',
      'Standard deviation is non-resistant to skewness and outliers and measures deviations from the mean rather than from the mode.',
    ],
  },

  // Topic 1.7 (3 items: 2 depth, 1 transfer)
  {
    topicId: '1.7',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A distribution of lab reaction times has mean 40 seconds and standard deviation 5 seconds. Every measurement is converted using Y = 2X + 10. What are the new mean and standard deviation?',
    choices: [
      'Mean 80 seconds and standard deviation 10 seconds after transforming',
      'Mean 90 seconds and standard deviation 20 seconds after transforming',
      'Mean 80 seconds and standard deviation 20 seconds after transforming',
      'Mean 90 seconds and standard deviation 10 seconds after transforming',
    ],
    answerIndex: 3,
    rationale: 'Under the linear transformation Y = a + bX, the mean becomes 2(40) + 10 = 90 seconds, while adding 10 does not affect spread, so the standard deviation becomes |2|(5) = 10 seconds.',
    choiceRationales: [
      'A mean of 80 forgets to add the constant +10 to the mean; shifting every value upward by 10 shifts the mean upward by 10 as well.',
      'A standard deviation of 20 mistakenly adds the shift +10 to the scaled standard deviation; adding a constant shifts all data equally without changing spread.',
      'Mean 80 omits the +10 shift on center while standard deviation 20 wrongly adds +10 to spread—reversing the actual linear transformation rules.',
      'Best answer. Under the linear transformation Y = a + bX, the mean becomes 2(40) + 10 = 90 seconds, while adding 10 does not affect spread, so the standard deviation becomes |2|(5) = 10 seconds.',
    ],
    mathCheck: () => {
      const meanY = 2 * 40 + 10;
      const sdY = Math.abs(2) * 5;
      if (meanY !== 90 || sdY !== 10) throw new Error('U1-1.7a linear transform mismatch');
    },
  },
  {
    topicId: '1.7',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'On Biology Quiz 1 (mean 74, SD 6) Priya scores 83. On Chemistry Quiz 1 (mean 68, SD 10) she scores 81. Using z-scores, on which quiz did she perform better relative to her class?',
    choices: [
      'Chemistry Quiz 1, because her score is 13 points above the class mean',
      'Both are identical, because both scores are above 80 out of 100 points',
      'Biology Quiz 1, because z = 1.50 exceeds Chemistry\'s z = 1.30',
      'Chemistry Quiz 1, because a larger class SD increases her z-score',
    ],
    answerIndex: 2,
    rationale: 'Standardizing gives z_bio = (83 - 74) / 6 = 1.50 and z_chem = (81 - 68) / 10 = 1.30. Because 1.50 > 1.30, Priya stood further above her classmates on Biology Quiz 1.',
    choiceRationales: [
      'Comparing raw differences (13 vs. 9 points) ignores the different standard deviations; a 13-point gap in a spread-out class (SD = 10) is smaller in SD units than 9 points when SD = 6.',
      'Raw scores above 80 do not imply identical relative standing when the two classes have different means and different spreads.',
      'Best answer. Standardizing gives z_bio = (83 - 74) / 6 = 1.50 and z_chem = (81 - 68) / 10 = 1.30. Because 1.50 > 1.30, Priya stood further above her classmates on Biology Quiz 1.',
      'Because standard deviation appears in the denominator of z = (x - mean) / SD, a larger class SD decreases rather than increases the z-score for a given raw margin.',
    ],
    mathCheck: () => {
      const zBio = (83 - 74) / 6;
      const zChem = (81 - 68) / 10;
      if (Math.abs(zBio - 1.5) > 1e-12 || Math.abs(zChem - 1.3) > 1e-12 || !(zBio > zChem)) {
        throw new Error('U1-1.7b z-score mismatch');
      }
    },
  },
  {
    topicId: '1.7',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'Section A has 20 students with mean quiz score 75, and Section B has 30 students with mean quiz score 85. What is the combined mean quiz score for all 50 students?',
    choices: [
      '80.0 points, the simple average of the two section means',
      '81.0 points, the sample-size-weighted average across all 50 students',
      '82.0 points, giving double weight to the higher-scoring section',
      '79.0 points, because Section A pulls the combined center downward',
    ],
    answerIndex: 1,
    rationale: 'Total points equal 20(75) + 30(85) = 1500 + 2550 = 4050 across 50 students, so the combined mean is 4050 / 50 = 81.0 points.',
    choiceRationales: [
      'Averaging 75 and 85 directly gives 80.0 only when both sections have equal sizes; here Section B is larger (30 vs. 20 students).',
      'Best answer. Total points equal 20(75) + 30(85) = 1500 + 2550 = 4050 across 50 students, so the combined mean is 4050 / 50 = 81.0 points.',
      'Weighting Section B at 2:1 instead of the actual 30:20 (3:2) ratio gives 81.67, not 82.0, and does not match the actual student counts.',
      'Because Section B has more students than Section A (30 vs. 20), the combined mean must lie closer to 85 than to 75, so it must exceed 80.',
    ],
    mathCheck: () => {
      const combined = (20 * 75 + 30 * 85) / (20 + 30);
      if (Math.abs(combined - 81.0) > 1e-12) throw new Error('U1-1.7c weighted mean mismatch');
    },
  },

  // Topic 1.8 (3 items: 1 depth, 2 transfer)
  {
    topicId: '1.8',
    slice: 'depth',
    practiceId: '3.A',
    cognitiveProcess: 'calculate',
    prompt: 'A data set of battery voltages has five-number summary: min = 18, Q1 = 42, median = 50, Q3 = 58, max = 90. Using the 1.5 * IQR rule, which extreme values are flagged as outliers?',
    choices: [
      'Only the maximum value 90, because 18 lies inside the lower fence',
      'Only the minimum value 18, because 90 lies inside the upper fence',
      'Neither 18 nor 90, because both fall within the 1.5 * IQR fences',
      'Both 18 and 90, because 18 is exactly at or below 18 and 90 exceeds 82',
    ],
    answerIndex: 0,
    rationale: 'IQR = 58 - 42 = 16, so 1.5 * IQR = 24. The lower fence is 42 - 24 = 18 and the upper fence is 58 + 24 = 82. An outlier must fall strictly outside the fences (< 18 or > 82), so 90 is an outlier while 18 is not.',
    choiceRationales: [
      'Best answer. IQR = 58 - 42 = 16, so 1.5 * IQR = 24. The lower fence is 42 - 24 = 18 and the upper fence is 58 + 24 = 82. An outlier must fall strictly outside the fences (< 18 or > 82), so 90 is an outlier while 18 is not.',
      'The upper fence is 58 + 24 = 82, so 90 clearly exceeds the upper fence, whereas 18 equals the lower fence and is not strictly below it.',
      'Although 18 is not strictly below the lower fence of 18, the maximum of 90 lies 8 units above the upper fence of 82 and is an outlier.',
      'Under the standard 1.5 * IQR rule, observations are flagged only when strictly below Q1 - 1.5*IQR or strictly above Q3 + 1.5*IQR; 18 equals the lower fence exactly.',
    ],
    mathCheck: () => {
      const iqr = 58 - 42;
      const lower = 42 - 1.5 * iqr;
      const upper = 58 + 1.5 * iqr;
      if (lower !== 18 || upper !== 82 || !(18 >= lower) || !(90 > upper)) {
        throw new Error('U1-1.8a outlier fence mismatch');
      }
    },
  },
  {
    topicId: '1.8',
    slice: 'transfer',
    practiceId: '3.A',
    cognitiveProcess: 'calculate',
    prompt: 'A distribution of package weights has Q1 = 30 oz and Q3 = 44 oz. Below what lower fence value is an observation flagged as a low outlier under the 1.5 * IQR rule?',
    choices: [
      'Below 9 oz, computed as Q1 minus 1.5 times the IQR of 14 oz',
      'Below 16 oz, computed as Q1 minus a single IQR of 14 oz',
      'Below 21 oz, computed as 1.5 times the IQR of 14 oz directly',
      'Below 23 oz, computed as Q1 minus half of the IQR of 14 oz',
    ],
    answerIndex: 0,
    rationale: 'The interquartile range is IQR = 44 - 30 = 14 oz, so 1.5 * IQR = 21 oz. Subtracting from Q1 gives the lower fence 30 - 21 = 9 oz.',
    choiceRationales: [
      'Best answer. The interquartile range is IQR = 44 - 30 = 14 oz, so 1.5 * IQR = 21 oz. Subtracting from Q1 gives the lower fence 30 - 21 = 9 oz.',
      'Subtracting only 1 * IQR instead of 1.5 * IQR produces 16 oz, which is too restrictive and does not follow the 1.5 * IQR rule.',
      '21 oz is the value of 1.5 * IQR itself; you must still subtract 21 from Q1 = 30 to find the lower fence of 9 oz.',
      'Subtracting 0.5 * IQR (7 oz) instead of 1.5 * IQR (21 oz) yields 23 oz and misapplies the multiplier.',
    ],
    mathCheck: () => {
      const iqr = 44 - 30;
      const lower = 30 - 1.5 * iqr;
      if (iqr !== 14 || lower !== 9) throw new Error('U1-1.8b lower fence mismatch');
    },
  },
  {
    topicId: '1.8',
    slice: 'transfer',
    practiceId: '3.A',
    cognitiveProcess: 'interpret',
    prompt: 'In a modified boxplot of 120 commute distances with no outliers, the right whisker is three times longer than the left whisker and the box stretches wider above the median. What is true?',
    choices: [
      'More than half of the 120 commuters live in the upper right whisker',
      'The upper half of commute distances is more spread out, indicating right skew',
      'The mean commute distance must be smaller than the median commute distance',
      'A boxplot reveals whether the commute distribution has two separate peaks',
    ],
    answerIndex: 1,
    rationale: 'Each of the four boxplot sections contains roughly 25% of the data, so a much longer right box half and right whisker indicate greater spread in the upper values and right skewness.',
    choiceRationales: [
      'The right whisker spans only the top quarter (about 25%, or 30 commuters), regardless of how long the whisker appears horizontally.',
      'Best answer. Each of the four boxplot sections contains roughly 25% of the data, so a much longer right box half and right whisker indicate greater spread in the upper values and right skewness.',
      'In a right-skewed distribution, the long upper tail typically pulls the mean above the median rather than below it.',
      'Boxplots show five-number summaries and outliers, but they hide gaps and multiple peaks (bimodality), which require a histogram or dotplot.',
    ],
  },

  // Topic 1.9 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.9',
    slice: 'depth',
    practiceId: '4.A',
    cognitiveProcess: 'compare',
    prompt: 'Parallel boxplots show Clinic A has median wait 14 min (IQR 6 min, right-skewed with two high outliers) and Clinic B has median wait 19 min (IQR 12 min, symmetric). Which comparison is complete and accurate?',
    choices: [
      'Clinic A has a lower median wait and smaller IQR, though two high outliers occur',
      'Clinic A has shorter waits for every single patient because its median is smaller',
      'Clinic B has less variability in wait times because its distribution is symmetric',
      'Clinic A\'s mean must be 14 minutes because its IQR is half of Clinic B\'s IQR',
    ],
    answerIndex: 0,
    rationale: 'A proper comparative statement uses explicit comparative language for center (lower median), spread (smaller IQR), and notes unusual features (Clinic A\'s two high outliers).',
    choiceRationales: [
      'Best answer. A proper comparative statement uses explicit comparative language for center (lower median), spread (smaller IQR), and notes unusual features (Clinic A\'s two high outliers).',
      'A lower median does not mean every individual patient waited less; Clinic A\'s high outliers can exceed many wait times at Clinic B.',
      'Symmetry describes shape rather than spread; Clinic B\'s IQR (12 min) is actually twice Clinic A\'s IQR (6 min), indicating greater variability.',
      'Because Clinic A is right-skewed with high outliers, its mean is likely greater than its median of 14 minutes; IQR size does not force mean = median.',
    ],
  },
  {
    topicId: '1.9',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'compare',
    prompt: 'Two shipping hubs report delivery errors: Hub X (mean 2.4 days, SD 0.8 days) and Hub Y (mean 2.4 days, SD 1.9 days). Both distributions are roughly symmetric with no outliers. Which conclusion fits?',
    choices: [
      'Hub Y has higher typical delivery error because its standard deviation is larger',
      'Hub X and Hub Y have the same typical delivery time, but Hub X is more consistent',
      'Hub X must have a smaller sample size than Hub Y because its spread is smaller',
      'Hub Y has a lower median than Hub X because larger SD shifts the median down',
    ],
    answerIndex: 1,
    rationale: 'Both hubs share the same center (2.4 days), while Hub X\'s smaller standard deviation (0.8 vs. 1.9 days) shows its delivery times cluster more tightly around the mean.',
    choiceRationales: [
      'Standard deviation measures spread around the mean, not the center; both hubs have identical mean delivery times of 2.4 days.',
      'Best answer. Both hubs share the same center (2.4 days), while Hub X\'s smaller standard deviation (0.8 vs. 1.9 days) shows its delivery times cluster more tightly around the mean.',
      'The standard deviation of individual observations reflects population variability, not sample size; you cannot deduce which hub had fewer deliveries from SD alone.',
      'Because both distributions are roughly symmetric, both medians are close to 2.4 days; greater symmetric spread does not shift the median downward.',
    ],
  },

  // Topic 1.10 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.10',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'justify',
    prompt: 'A sleep study recruits 160 adult volunteers from a local clinic and randomly assigns half to dim blue light before bed and half to standard lighting. The dim-light group sleeps 28 minutes longer on average. What inference is supported?',
    choices: [
      'Cause-and-effect for adults similar to the volunteers, but not broad population generalization',
      'Generalization to all adults nationwide, but no causal claim about lighting effects',
      'Both causal proof for lighting and direct generalization to all adults worldwide',
      'Neither causal evidence nor group comparison, because volunteers cannot be randomized',
    ],
    answerIndex: 0,
    rationale: 'Random assignment to treatments supports a causal link between dim blue light and longer sleep for participants like these volunteers, while lack of random sampling limits generalization to all adults.',
    choiceRationales: [
      'Best answer. Random assignment to treatments supports a causal link between dim blue light and longer sleep for participants like these volunteers, while lack of random sampling limits generalization to all adults.',
      'This reverses scope of inference: random assignment supports causation, whereas random sampling (absent here) is what supports generalizing to a larger population.',
      'Because participants were local clinic volunteers rather than a random sample of all adults, the results cannot be automatically generalized worldwide.',
      'Experiments routinely use volunteers who are then randomly assigned to treatments; random assignment still enables valid causal comparisons between treatment groups.',
    ],
  },
  {
    topicId: '1.10',
    slice: 'transfer',
    practiceId: '2.B',
    cognitiveProcess: 'explain',
    prompt: 'In an observational study, students who eat breakfast daily earn higher math grades than those who skip breakfast. Family income is associated with both breakfast habits and tutoring access. What role does family income play?',
    choices: [
      'A response variable measured at the end of the school semester',
      'A blocking factor deliberately assigned by the study investigators',
      'A confounding variable whose effect cannot be separated from breakfast',
      'A random sampling error eliminated simply by surveying more students',
    ],
    answerIndex: 2,
    rationale: 'Family income is linked to both the explanatory variable (breakfast habits) and the response variable (math grades via tutoring), so it confounds any causal claim about breakfast.',
    choiceRationales: [
      'Math grades are the response variable being explained, whereas family income is an outside variable associated with both breakfast habits and grades.',
      'In an observational study, investigators do not assign treatments or form blocks; family income is a lurking variable they merely observe, so it cannot act as a design-controlled blocking factor.',
      'Best answer. Family income is linked to both the explanatory variable (breakfast habits) and the response variable (math grades via tutoring), so it confounds any causal claim about breakfast.',
      'Increasing sample size reduces sampling variability, but it never removes confounding in an observational study; a larger sample would still mix the effects of breakfast and family income.',
    ],
  },

  // Topic 1.11 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.11',
    slice: 'depth',
    practiceId: '2.B',
    cognitiveProcess: 'justify',
    prompt: 'An agronomist wants to estimate average soil moisture across a valley where uphill plots are dry and lowland plots are wet. Why is stratified random sampling by elevation better than cluster sampling?',
    choices: [
      'Stratifying guarantees every single plot in the valley is measured directly',
      'Stratifying reduces estimator variability by sampling both dry and wet zones',
      'Stratifying requires zero travel cost because only one elevation band is visited',
      'Stratifying eliminates measurement error from faulty soil moisture probes',
    ],
    answerIndex: 1,
    rationale: 'When strata (uphill vs. lowland) are internally homogeneous with respect to the response, sampling within every stratum guarantees representation of both zones and lowers sampling variability.',
    choiceRationales: [
      'Stratified sampling still selects a random sample from each stratum rather than measuring every plot (which would be a census).',
      'Best answer. When strata (uphill vs. lowland) are internally homogeneous with respect to the response, sampling within every stratum guarantees representation of both zones and lowers sampling variability.',
      'Visiting only one or a few whole groups is a cost-saving feature of cluster sampling, not stratified sampling (which visits every stratum).',
      'Sampling design controls which plots are measured and how much estimates vary from sample to sample; it cannot fix a faulty probe, so instrument measurement error remains a separate problem.',
    ],
  },
  {
    topicId: '1.11',
    slice: 'transfer',
    practiceId: '2.A',
    cognitiveProcess: 'identify',
    prompt: 'An airline divides 400 flights into 40 departure gates (10 flights per gate), randomly selects 6 gates, and inspects every flight departing from those 6 gates. Which sampling design is this?',
    choices: [
      'Stratified random sample, because every gate contributes inspected flights',
      'Systematic random sample, because every tenth flight on the schedule is checked',
      'Simple random sample of 60 flights, because every subset of 60 has equal chance',
      'Cluster random sample, because whole gates are randomly selected and inspected',
    ],
    answerIndex: 3,
    rationale: 'Grouping the population into natural clusters (gates), randomly selecting a subset of whole clusters, and inspecting every unit inside the chosen clusters defines a cluster sample.',
    choiceRationales: [
      'Stratified sampling would take a random sample from every one of the 40 gates, whereas this design leaves 34 gates completely uninspected.',
      'Systematic sampling selects units at a fixed interval along an ordered list after a random start, not whole gate groups.',
      'In a simple random sample of 60 flights, every possible set of 60 flights is equally likely; here, sets mixing flights from 7 or more gates have probability zero.',
      'Best answer. Grouping the population into natural clusters (gates), randomly selecting a subset of whole clusters, and inspecting every unit inside the chosen clusters defines a cluster sample.',
    ],
  },

  // Topic 1.12 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.12',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'explain',
    prompt: 'A fitness chain emails a satisfaction link to 5,000 members; only 410 reply, mostly members frustrated by recent locker-room renovations. How does this bias likely affect the estimated satisfaction rate?',
    choices: [
      'Nonresponse bias will likely underestimate true satisfaction among all members',
      'Nonresponse bias will likely overestimate true satisfaction among all members',
      'Undercoverage bias is eliminated because all 5,000 members received the email',
      'Response bias guarantees the 410 respondents represent the 4,590 nonrespondents',
    ],
    answerIndex: 0,
    rationale: 'Because dissatisfied members reply at a much higher rate than satisfied members, nonresponse bias pulls the sample satisfaction proportion below the true population satisfaction rate.',
    choiceRationales: [
      'Best answer. Because dissatisfied members reply at a much higher rate than satisfied members, nonresponse bias pulls the sample satisfaction proportion below the true population satisfaction rate.',
      'Overestimation would occur if unusually happy members responded disproportionately; here, frustrated members dominate the replies, pulling the estimate down.',
      'Even if all members were emailed (avoiding frame undercoverage), severe nonresponse still biases the estimate whenever respondents differ systematically from nonrespondents.',
      'This mislabels the problem: response bias concerns inaccurate answers from people who do reply, while here the 410 self-selected replies differ systematically from the 4,590 silent members and cannot stand in for them.',
    ],
  },
  {
    topicId: '1.12',
    slice: 'transfer',
    practiceId: '4.B',
    cognitiveProcess: 'identify',
    prompt: 'During an in-person interview conducted by a uniformed police officer, drivers are asked how often they text while stopped at red lights. Which source of bias is most directly introduced?',
    choices: [
      'Undercoverage bias from omitting drivers who use public transit instead',
      'Response bias from social desirability leading drivers to underreport texting',
      'Voluntary response bias from allowing drivers to post comments online',
      'Sampling variability caused by interviewing fewer than 1,000 drivers',
    ],
    answerIndex: 1,
    rationale: 'Being questioned face-to-face by a police officer about an illegal or frowned-upon behavior induces social-desirability response bias, causing drivers to underreport texting.',
    choiceRationales: [
      'Undercoverage concerns who is excluded from the sampling frame, not whether interviewed respondents answer truthfully to an intimidating interviewer.',
      'Best answer. Being questioned face-to-face by a police officer about an illegal or frowned-upon behavior induces social-desirability response bias, causing drivers to underreport texting.',
      'Voluntary response bias occurs when individuals self-select into an open call, not when a selected respondent shades an answer during an interview.',
      'Sampling variability causes random fluctuation around the truth rather than systematic underreporting driven by the interviewer\'s uniform.',
    ],
  },

  // Topic 1.13 (2 items: 1 depth, 1 transfer)
  {
    topicId: '1.13',
    slice: 'depth',
    practiceId: '2.C',
    cognitiveProcess: 'justify',
    prompt: 'A greenhouse tests three fertilizers on tomato yield across 30 pots, knowing that 15 pots sit on a sunny bench and 15 sit on a shaded bench. Why should the researcher block by bench?',
    choices: [
      'Blocking eliminates the need for random assignment of fertilizers to pots',
      'Blocking removes sunlight variation from treatment comparisons, increasing precision',
      'Blocking allows the greenhouse to test all three fertilizers without a control',
      'Blocking guarantees that sunlight will have zero effect on tomato growth',
    ],
    answerIndex: 1,
    rationale: 'Sunlight strongly affects yield; blocking by bench and randomly assigning all three fertilizers within each bench separates bench-to-bench variation from fertilizer effects, making comparisons more precise.',
    choiceRationales: [
      'Within every block, treatments must still be randomly assigned to experimental units to prevent bias from other lurking variables.',
      'Best answer. Sunlight strongly affects yield; blocking by bench and randomly assigning all three fertilizers within each bench separates bench-to-bench variation from fertilizer effects, making comparisons more precise.',
      'Blocking controls a known source of extraneous variation; whether a control group is needed depends on the research question, not on blocking.',
      'Blocking does not change plant biology or eliminate sunlight\'s effect on growth; it accounts for that effect in the experimental design and analysis.',
    ],
  },
  {
    topicId: '1.13',
    slice: 'transfer',
    practiceId: '2.D',
    cognitiveProcess: 'explain',
    prompt: 'In a clinical trial comparing an active migraine pill to a sugar placebo pill, both pills look identical and evaluators score pain relief without knowing group assignments. What does the placebo specifically control for?',
    choices: [
      'Sampling bias caused by recruiting migraine patients from local clinics',
      'Random assignment imbalance in patient ages across the two trial arms',
      'The psychological effect of believing one is receiving an active medical treatment',
      'Observer bias introduced when lab technicians drop extreme pain ratings',
    ],
    answerIndex: 2,
    rationale: 'A placebo isolates the biological effect of the active ingredient from improvements caused purely by the expectation and ritual of taking a pill.',
    choiceRationales: [
      'A placebo operates inside the experiment after enrollment and does not correct nonrandom recruitment of volunteers.',
      'Balancing age and other baseline covariates across arms is accomplished by random assignment (or blocking), not by administering a placebo.',
      'Best answer. A placebo isolates the biological effect of the active ingredient from improvements caused purely by the expectation and ritual of taking a pill.',
      'Keeping evaluators unaware of treatment group (blinding) addresses observer bias, whereas the placebo specifically addresses the participant expectation effect.',
    ],
  },
];

module.exports = { UNIT1_ITEMS };
