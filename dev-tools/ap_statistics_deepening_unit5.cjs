'use strict';

// 28 original AP Statistics deepening items for Unit 5:
// Regression Analysis (Topics 5.1 - 5.5)
// Exact balance: 14 depth + 14 transfer.

const UNIT5_ITEMS = [
  // Topic 5.1 (5 items: 3 depth, 2 transfer)
  {
    topicId: '5.1',
    slice: 'depth',
    practiceId: '2.B',
    cognitiveProcess: 'identify',
    prompt: 'A marine biologist collects sea-surface temperature and coral bleaching percentage across 40 reef sites to predict bleaching from temperature. Which variable belongs on the horizontal axis of the scatterplot?',
    choices: [
      'Coral bleaching percentage, because percentages always go on the horizontal axis',
      'Reef site ID number, because every individual observation needs its own x-value',
      'Sea-surface temperature, because it is the explanatory variable used to predict bleaching',
      'Either variable arbitrarily, because explanatory and response roles do not affect regression',
    ],
    answerIndex: 2,
    rationale: 'In a scatterplot intended for prediction, the explanatory variable (sea-surface temperature) is placed on the horizontal (x) axis and the response variable (coral bleaching percentage) on the vertical (y) axis.',
    choiceRationales: [
      'Whether a variable is a percentage does not determine axis placement; coral bleaching is the outcome being predicted, so it belongs on the vertical axis.',
      'Site ID is a categorical label rather than a quantitative variable being related to bleaching in a bivariate scatterplot.',
      'Best answer. In a scatterplot intended for prediction, the explanatory variable (sea-surface temperature) is placed on the horizontal (x) axis and the response variable (coral bleaching percentage) on the vertical (y) axis.',
      'While correlation r is symmetric in x and y, least-squares regression predicts y from x, so swapping axes changes the fitted regression line and predictions.',
    ],
  },
  {
    topicId: '5.1',
    slice: 'depth',
    practiceId: '4.A',
    cognitiveProcess: 'describe',
    prompt: 'A scatterplot of engine horsepower (x) versus city fuel efficiency in mpg (y) shows points curving steadily downward at a flattening rate, with one sports car far to the right and slightly above the curve. Which description captures all key features?',
    choices: [
      'Negative, moderately strong, curved (nonlinear) association with one high-horsepower outlier',
      'Positive, linear, weak association with no unusual features visible in the plot',
      'Negative, strictly linear association because fuel efficiency always drops with power',
      'Zero association because curved patterns cannot have a consistent direction',
    ],
    answerIndex: 0,
    rationale: 'A complete scatterplot description states direction (negative), form (curved/nonlinear), strength (moderately strong), and unusual features (one high-horsepower outlier above the curve).',
    choiceRationales: [
      'Best answer. A complete scatterplot description states direction (negative), form (curved/nonlinear), strength (moderately strong), and unusual features (one high-horsepower outlier above the curve).',
      'Points moving downward from left to right indicate a negative (not positive) direction, and the flattening curve is nonlinear rather than linear.',
      'A steadily flattening curve is nonlinear; calling it strictly linear ignores the visible curvature in form.',
      'Nonlinear patterns can still have a clear negative direction (as x increases, y consistently tends to decrease).',
    ],
  },
  {
    topicId: '5.1',
    slice: 'depth',
    practiceId: '4.A',
    cognitiveProcess: 'explain',
    prompt: 'In a scatterplot of daily temperature versus iced tea sales across two cities, each city separately shows a strong positive trend, but when plotted together the overall cloud slopes downward because the cooler city is much larger. What phenomenon is occurring?',
    choices: [
      'Extrapolation error from predicting sales at freezing temperatures',
      'A lurking subgroup (city size) reversing the aggregate association across clusters',
      'Heteroscedasticity caused by measuring temperature in Celsius rather than Fahrenheit',
      'Sampling bias caused by plotting more than 20 points on the same coordinate plane',
    ],
    answerIndex: 1,
    rationale: 'Combining distinct subgroups that differ in baseline level (large cool city vs. small warm city) can reverse the apparent trend in the combined scatterplot (a confounding/Simpson-like clustering effect).',
    choiceRationales: [
      'Extrapolation involves predicting outside the observed x-range, whereas here the issue is pooling two distinct city clusters with different baselines.',
      'Best answer. Combining distinct subgroups that differ in baseline level (large cool city vs. small warm city) can reverse the apparent trend in the combined scatterplot (a confounding/Simpson-like clustering effect).',
      'Changing temperature units linearly between Celsius and Fahrenheit never reverses the direction or creates subgroup clustering.',
      'The number of points plotted has nothing to do with sampling bias, which comes from how cases are selected; the reversal described here comes from the structure of the combined data, not the point count.',
    ],
  },
  {
    topicId: '5.1',
    slice: 'transfer',
    practiceId: '4.A',
    cognitiveProcess: 'compare',
    prompt: 'Plot A shows heights and weights clustering tightly along a rising line; Plot B shows hours slept and quiz scores forming a broad, loose upward cloud with the same slope. How do their associations compare?',
    choices: [
      'Plot B has a stronger linear association because its points span more vertical space',
      'Both plots have identical strength because both share the same positive slope',
      'Plot A has a stronger linear association because points deviate less from the line',
      'Plot A is nonlinear because tightly clustered points have smaller residuals',
    ],
    answerIndex: 2,
    rationale: 'Strength of a linear association reflects how closely points follow a straight line (smaller vertical scatter around the line), not the steepness of the slope; thus Plot A is stronger.',
    choiceRationales: [
      'Wider vertical scatter around the line means weaker linear strength and larger residuals, not stronger association.',
      'Slope depends on measurement units and does not measure strength; two plots with equal slopes can have very different correlations and strengths.',
      'Best answer. Strength of a linear association reflects how closely points follow a straight line (smaller vertical scatter around the line), not the steepness of the slope; thus Plot A is stronger.',
      'Small residuals around a straight line are the sign of a strong linear relationship; nonlinearity shows up as a curved pattern in the scatterplot or residual plot, not as tight clustering.',
    ],
  },
  {
    topicId: '5.1',
    slice: 'transfer',
    practiceId: '2.B',
    cognitiveProcess: 'select',
    prompt: 'A scatterplot of bacterial population count (y) against elapsed hours (x) rises steeply in an exponential curve. Which strategy is standard in AP Statistics before fitting a linear model?',
    choices: [
      'Delete the later hours until the remaining early points look roughly straight',
      'Fit a standard linear line anyway because least squares minimizes all curvature',
      'Switch the axes so bacterial count is on the x-axis to remove the curve',
      'Transform the response using log(y) or ln(y) and check whether (x, log(y)) is linear',
    ],
    answerIndex: 3,
    rationale: 'When y grows exponentially with x (y = a * b^x), taking log(y) or ln(y) linearizes the relationship into log(y) = log(a) + x * log(b), which can then be checked with a scatterplot and residual plot.',
    choiceRationales: [
      'Deleting valid observations from later hours throws away critical data and distorts the true growth relationship.',
      'Least-squares regression only finds the best straight line; it cannot straighten or eliminate genuine exponential curvature.',
      'Swapping the axes turns an exponential curve into a logarithmic one, which is still curved; changing which variable is explanatory does not linearize the relationship and also changes the question.',
      'Best answer. When y grows exponentially with x (y = a * b^x), taking log(y) or ln(y) linearizes the relationship into log(y) = log(a) + x * log(b), which can then be checked with a scatterplot and residual plot.',
    ],
  },

  // Topic 5.2 (5 items: 2 depth, 3 transfer)
  {
    topicId: '5.2',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A least-squares regression line has negative slope b = -3.4 and coefficient of determination r-squared = 0.64. What is the correlation coefficient r?',
    choices: [
      'r = -0.80, taking the negative square root of 0.64 to match the negative slope',
      'r = 0.80, because correlation is always the positive square root of r-squared',
      'r = -0.41, squaring 0.64 and keeping the negative sign of the slope',
      'r = -0.32, dividing r-squared by 2 and attaching the sign of the slope',
    ],
    answerIndex: 0,
    rationale: 'Because r^2 = 0.64, |r| = sqrt(0.64) = 0.80. The sign of r always matches the sign of the regression slope b = -3.4 < 0, so r = -0.80.',
    choiceRationales: [
      'Best answer. Because r^2 = 0.64, |r| = sqrt(0.64) = 0.80. The sign of r always matches the sign of the regression slope b = -3.4 < 0, so r = -0.80.',
      'r = +0.80 contradicts the negative slope b = -3.4; correlation and least-squares slope always share the same sign.',
      'Squaring 0.64 gives 0.4096, which is r to the fourth power; r-squared is already the square of the correlation, so squaring it again moves further from r instead of undoing the square.',
      'Halving 0.64 confuses taking a square root with dividing by 2; the two operations agree only for 0 and 4, so halving r-squared does not recover the size of the correlation r.',
    ],
    mathCheck: () => {
      const r = -Math.sqrt(0.64);
      if (Math.abs(r - (-0.80)) > 1e-12) throw new Error('U5-5.2a r from r2 mismatch');
    },
  },
  {
    topicId: '5.2',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'explain',
    prompt: 'A physics lab records projectile height y and elapsed time x along a symmetric parabolic arc from launch to landing, obtaining correlation r = 0.00. What does r = 0.00 imply here?',
    choices: [
      'Height and elapsed time have no relationship of any kind during flight',
      'There is no linear trend between x and y despite a strong curved relationship',
      'A calculation error occurred because r cannot equal 0 for real physical data',
      'The data points must be scattered completely randomly across the entire plot',
    ],
    answerIndex: 1,
    rationale: 'Correlation r measures only the strength and direction of a linear association. A perfectly symmetric parabolic relationship can have r = 0 despite an exact curved pattern.',
    choiceRationales: [
      'A strong deterministic parabolic relationship exists between height and time; r = 0 only indicates the absence of a linear trend, not absence of any relationship.',
      'Best answer. Correlation r measures only the strength and direction of a linear association. A perfectly symmetric parabolic relationship can have r = 0 despite an exact curved pattern.',
      'Real data can have r = 0 whenever the linear trend is absent; a symmetric arch rises and then falls, so the positive and negative products of z-scores cancel exactly.',
      'r = 0 does not imply random scatter; points lying exactly on a symmetric arch have r = 0 because correlation detects only straight-line trends, not curved patterns.',
    ],
    mathCheck: () => {
      const xs = [-2, -1, 0, 1, 2];
      const ys = xs.map((x) => 4 - x * x);
      const mx = 0, my = ys.reduce((a, b) => a + b, 0) / ys.length;
      const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
      if (Math.abs(num) > 1e-12) throw new Error('U5-5.2b parabolic r=0 check');
    },
  },
  {
    topicId: '5.2',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'explain',
    prompt: 'For 30 homes, the correlation between living area (sq ft) and selling price (dollars) is r = 0.85. If the analyst swaps the axes (predicting area from price) and converts price to thousands of dollars, what is the new correlation?',
    choices: [
      'r = 0.00085, because dividing prices by 1,000 scales r by 1/1,000',
      'r = 1 / 0.85 = 1.18, because swapping x and y takes the reciprocal of r',
      'r = 0.85, because correlation is unitless and unchanged by swapping or rescaling',
      'r = -0.85, because swapping explanatory and response variables flips the sign',
    ],
    answerIndex: 2,
    rationale: 'Correlation r is computed from standardized z-scores (z_x * z_y), so it has no units, is unchanged by positive linear unit conversions, and is completely symmetric when x and y are swapped.',
    choiceRationales: [
      'Because correlation uses standardized z-scores, dividing y by 1,000 does not change z_y and leaves r unchanged at 0.85.',
      'Correlation always satisfies -1 <= r <= 1 (1.18 is impossible) and is symmetric rather than inverted when x and y are swapped.',
      'Best answer. Correlation r is computed from standardized z-scores (z_x * z_y), so it has no units, is unchanged by positive linear unit conversions, and is completely symmetric when x and y are swapped.',
      'Swapping x and y leaves every product z_x * z_y unchanged, so the sign of r cannot flip; correlation treats the two variables symmetrically, unlike the regression slope, whose value depends on which variable is the response.',
    ],
  },
  {
    topicId: '5.2',
    slice: 'transfer',
    practiceId: '4.B',
    cognitiveProcess: 'interpret',
    prompt: 'Twenty points form a loose circular cloud with r = 0.05 near (10, 10). Adding one extreme point at (90, 95) changes the correlation to r = 0.91. What property of correlation does this demonstrate?',
    choices: [
      'Correlation is resistant to outliers as long as n is at least 20',
      'Correlation is non-resistant and can be heavily inflated by a single outlier far in x and y',
      'Adding any point with positive coordinates always drives correlation toward +1',
      'The original 20 points must actually have been strongly linear all along',
    ],
    answerIndex: 1,
    rationale: 'Because r relies on means, standard deviations, and products of z-scores, it is non-resistant: one extreme point far along the diagonal creates a huge positive z_x * z_y term and artificially inflates r.',
    choiceRationales: [
      'Correlation is not resistant to outliers; a single point far from the cloud can drastically alter r even when n = 20.',
      'Best answer. Because r relies on means, standard deviations, and products of z-scores, it is non-resistant: one extreme point far along the diagonal creates a huge positive z_x * z_y term and artificially inflates r.',
      'A point with positive coordinates at (90, 1) (high x, low y) would pull r negative rather than toward +1; position relative to the mean determines the direction of pull.',
      'The cloud of 20 points had almost no linear trend (r = 0.05); the high correlation of 0.91 is an artifact of the single extreme point.',
    ],
  },
  {
    topicId: '5.2',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A data set of 3 points has standardized values (z_x, z_y): (-1, -1), (0, 0), and (1, 1). Using r = (1 / (n - 1)) * sum(z_x * z_y), what is r?',
    choices: [
      'r = 0.67, dividing the sum of products 2 by n = 3 instead of n - 1 = 2',
      'r = 0.00, because the sum of z_x values and the sum of z_y values are each 0',
      'r = 2.00, summing the products z_x * z_y without dividing by n - 1',
      'r = 1.00, dividing (-1)(-1) + (0)(0) + (1)(1) = 2 by n - 1 = 2',
    ],
    answerIndex: 3,
    rationale: 'The sum of products is (-1)(-1) + (0)(0) + (1)(1) = 1 + 0 + 1 = 2. Dividing by n - 1 = 3 - 1 = 2 gives r = 2 / 2 = 1.00 (a perfect positive linear fit).',
    choiceRationales: [
      '0.67 divides by n = 3 instead of n - 1 = 2; when z-scores use sample SDs (denominator n - 1), r also divides by n - 1.',
      'Although individual z-scores sum to 0, the products (-1)(-1) = +1 and (1)(1) = +1 are both positive and do not cancel.',
      'Correlation always lies between -1 and 1, so 2.00 is impossible; summing the z-score products is only the first step, and the sum must then be averaged by dividing by n - 1.',
      'Best answer. The sum of products is (-1)(-1) + (0)(0) + (1)(1) = 1 + 0 + 1 = 2. Dividing by n - 1 = 3 - 1 = 2 gives r = 2 / 2 = 1.00 (a perfect positive linear fit).',
    ],
    mathCheck: () => {
      const pairs = [[-1, -1], [0, 0], [1, 1]];
      const r = pairs.reduce((s, [zx, zy]) => s + zx * zy, 0) / (pairs.length - 1);
      if (Math.abs(r - 1.0) > 1e-12) throw new Error('U5-5.2e z-product r mismatch');
    },
  },

  // Topic 5.3 (6 items: 3 depth, 3 transfer)
  {
    topicId: '5.3',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'Summary statistics for study hours (x) and quiz score (y) are x-bar = 6, s_x = 2, y-bar = 78, s_y = 10, and r = 0.80. What are the slope b and y-intercept a of the least-squares regression line y-hat = a + bx?',
    choices: [
      'Slope b = 4.0 and y-intercept a = 54.0, using b = r(s_y / s_x) and a = y-bar - b*x-bar',
      'Slope b = 0.16 and y-intercept a = 77.04, inverting the ratio to r(s_x / s_y)',
      'Slope b = 4.0 and y-intercept a = 78.0, setting the intercept equal to y-bar',
      'Slope b = 5.0 and y-intercept a = 48.0, omitting the correlation factor r = 0.80',
    ],
    answerIndex: 0,
    rationale: 'The LSRL slope is b = r * (s_y / s_x) = 0.80 * (10 / 2) = 4.0. Since the line passes through (x-bar, y-bar) = (6, 78), the intercept is a = 78 - 4.0(6) = 54.0.',
    choiceRationales: [
      'Best answer. The LSRL slope is b = r * (s_y / s_x) = 0.80 * (10 / 2) = 4.0. Since the line passes through (x-bar, y-bar) = (6, 78), the intercept is a = 78 - 4.0(6) = 54.0.',
      '0.16 = 0.80(2 / 10) puts s_x over s_y; the slope converts a change in hours into points, so the response SD belongs in the numerator, and the intercept 77.04 inherits the same error.',
      'The y-intercept is the predicted y when x = 0, not when x = x-bar = 6; setting a = y-bar ignores subtracting b * x-bar.',
      'b = 10 / 2 = 5.0 omits multiplying by r = 0.80, which gives the SD-line slope rather than the least-squares regression slope.',
    ],
    mathCheck: () => {
      const b = 0.80 * (10 / 2);
      const a = 78 - b * 6;
      if (Math.abs(b - 4.0) > 1e-12 || Math.abs(a - 54.0) > 1e-12) throw new Error('U5-5.3a LSRL from stats mismatch');
    },
  },
  {
    topicId: '5.3',
    slice: 'depth',
    practiceId: '4.D',
    cognitiveProcess: 'verify',
    prompt: 'A least-squares regression line is y-hat = 15 + 2.5x. If the sample mean of x is x-bar = 12, what must the sample mean y-bar of the response variable equal?',
    choices: [
      'y-bar = 15, because every least-squares line centers vertically on its y-intercept',
      'y-bar = 45, because every least-squares line passes directly through (x-bar, y-bar)',
      'y-bar = 30, multiplying the slope 2.5 by x-bar = 12 without adding the intercept',
      'Cannot be determined without knowing the correlation r and sample size n',
    ],
    answerIndex: 1,
    rationale: 'Because a = y-bar - b*x-bar, the point (x-bar, y-bar) always lies exactly on the least-squares regression line. Substituting x = 12 gives y-bar = 15 + 2.5(12) = 15 + 30 = 45.',
    choiceRationales: [
      '15 is the predicted y at x = 0, the y-intercept; the mean of y pairs with the mean of x, not with x = 0, and a least-squares line does not center vertically on its intercept.',
      'Best answer. Because a = y-bar - b*x-bar, the point (x-bar, y-bar) always lies exactly on the least-squares regression line. Substituting x = 12 gives y-bar = 15 + 2.5(12) = 15 + 30 = 45.',
      '30 = 2.5(12) is only the slope term; any value on the line y-hat = 15 + 2.5x must include the intercept 15, so leaving it out drops part of the prediction.',
      'The identity y-bar = a + b*x-bar holds for every least-squares regression line regardless of r or n.',
    ],
    mathCheck: () => {
      const ybar = 15 + 2.5 * 12;
      if (Math.abs(ybar - 45) > 1e-12) throw new Error('U5-5.3b (xbar,ybar) check');
    },
  },
  {
    topicId: '5.3',
    slice: 'depth',
    practiceId: '2.A',
    cognitiveProcess: 'interpret',
    prompt: 'Computer regression output predicting house price (in $1,000s) from area (sq ft) shows: Constant Coef = 28.5, SE Coef = 14.2; Area Coef = 0.145, SE Coef = 0.018; S = 22.4, R-Sq = 76.2%. What is the LSRL equation?',
    choices: [
      'Price-hat = 14.2 + 0.018(Area), using the standard error column coefficients',
      'Price-hat = 0.145 + 28.5(Area), swapping the intercept and slope coefficients',
      'Price-hat = 28.5 + 0.145(Area), reading Constant and Area from the Coef column',
      'Price-hat = 22.4 + 0.762(Area), using S and R-Sq as intercept and slope',
    ],
    answerIndex: 2,
    rationale: 'In standard regression output, the Coef column gives the intercept (Constant = 28.5) and slope (Area = 0.145), yielding Price-hat = 28.5 + 0.145(Area).',
    choiceRationales: [
      '14.2 and 0.018 are the standard errors of the intercept and slope estimates (SE Coef), not the estimated coefficients themselves.',
      'Swapping 28.5 and 0.145 assigns the Constant term to the slope and the Area coefficient to the intercept.',
      'Best answer. In standard regression output, the Coef column gives the intercept (Constant = 28.5) and slope (Area = 0.145), yielding Price-hat = 28.5 + 0.145(Area).',
      'S = 22.4 is the standard deviation of the residuals and R-Sq = 76.2% is the coefficient of determination, not the regression line equation.',
    ],
  },
  {
    topicId: '5.3',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'interpret',
    prompt: 'A regression model predicting adult foot length (cm) from height (cm) for heights between 150 cm and 195 cm is Foot-hat = -3.8 + 0.165(Height). Why is the y-intercept -3.8 cm not physically meaningful here?',
    choices: [
      'A negative intercept proves the slope must also be negative across adults',
      'Height = 0 cm is impossible for an adult and far outside the observed range 150-195 cm',
      'The y-intercept is only meaningful when r-squared equals exactly 1.00',
      'Standard regression lines are required to pass through the origin (0, 0)',
    ],
    answerIndex: 1,
    rationale: 'The y-intercept predicts foot length at Height = 0 cm, which is physically impossible for an adult and represents extreme extrapolation below 150 cm.',
    choiceRationales: [
      'A positive linear trend can easily have a negative y-intercept without any inconsistency with its positive slope +0.165.',
      'Best answer. The y-intercept predicts foot length at Height = 0 cm, which is physically impossible for an adult and represents extreme extrapolation below 150 cm.',
      'Meaningfulness of the y-intercept depends on whether x = 0 makes sense in context and lies near observed data, not on whether r-squared = 1.',
      'Least-squares lines are not forced through (0, 0); they always pass through the point of means (x-bar, y-bar), and the intercept is whatever value makes that happen.',
    ],
  },
  {
    topicId: '5.3',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A linear model predicting fuel cost (dollars) from trip distance (miles) is Cost-hat = 18.0 + 0.32(Miles). How much does predicted fuel cost increase when a trip is 25 miles longer?',
    choices: [
      '$26.00, adding the fixed $18.00 intercept to the change in distance cost',
      '$18.32, adding one unit of slope to the fixed $18.00 intercept',
      '$8.00, multiplying the slope $0.32 per mile by the 25-mile increase',
      '$78.13, dividing 25 miles by the slope $0.32 per mile',
    ],
    answerIndex: 2,
    rationale: 'For a change delta_x = 25 miles, the predicted change in response is b * delta_x = 0.32 * 25 = $8.00; the intercept $18.00 cancels out when taking the difference between two predictions.',
    choiceRationales: [
      '$26.00 = 18.0 + 0.32(25) is the predicted total cost of a 25-mile trip, not the change in predicted cost for adding 25 miles.',
      '$18.32 is the predicted cost for a 1-mile trip rather than the incremental cost of 25 additional miles.',
      'Best answer. For a change delta_x = 25 miles, the predicted change in response is b * delta_x = 0.32 * 25 = $8.00; the intercept $18.00 cancels out when taking the difference between two predictions.',
      'Dividing 25 by 0.32 inverts the units (miles squared per dollar) instead of multiplying ($/mile) * miles.',
    ],
    mathCheck: () => {
      const deltaY = 0.32 * 25;
      if (Math.abs(deltaY - 8.0) > 1e-12) throw new Error('U5-5.3e delta y mismatch');
    },
  },
  {
    topicId: '5.3',
    slice: 'transfer',
    practiceId: '4.D',
    cognitiveProcess: 'interpret',
    prompt: 'A regression model predicting marathon finish time (minutes) from weekly training mileage (miles) has slope b = -1.6 minutes per mile. Which interpretation uses proper statistical language?',
    choices: [
      'Each additional weekly training mile causes a runner to finish exactly 1.6 minutes faster',
      'Predicted marathon finish time drops by 1.6 minutes on average per extra weekly mile',
      'Runners who train 0 miles per week are predicted to finish in -1.6 minutes',
      'Every runner who increases training by 1 mile per week drops 1.6 minutes with zero error',
    ],
    answerIndex: 1,
    rationale: 'Proper slope interpretation avoids deterministic or causal overclaiming by stating that predicted (or average) finish time decreases by 1.6 minutes for each 1-unit increase in weekly training mileage.',
    choiceRationales: [
      'Regression on observational runner data cannot assert causation ("causes") or exact deterministic outcomes for every individual.',
      'Best answer. Proper slope interpretation avoids deterministic or causal overclaiming by stating that predicted (or average) finish time decreases by 1.6 minutes for each 1-unit increase in weekly training mileage.',
      'Confusing slope (-1.6 min/mile) with y-intercept misinterprets the rate of change as a baseline value at x = 0.',
      'Individual runners vary around the regression line with nonzero residuals; the slope describes the change in predicted mean response, not an exact change for every individual.',
    ],
  },

  // Topic 5.4 (6 items: 3 depth, 3 transfer)
  {
    topicId: '5.4',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'A least-squares line predicting battery life (hours) from screen brightness (%) is Life-hat = 14.0 - 0.08(Brightness). A laptop tested at 50% brightness lasts 8.5 hours. What is its residual?',
    choices: [
      '-1.5 hours, because observed 8.5 minus predicted 10.0 equals -1.5',
      '+1.5 hours, subtracting observed 8.5 from predicted 10.0 instead',
      '+10.0 hours, reporting the predicted battery life rather than the residual',
      '-5.5 hours, subtracting the y-intercept 14.0 from observed 8.5 directly',
    ],
    answerIndex: 0,
    rationale: 'First compute y-hat = 14.0 - 0.08(50) = 14.0 - 4.0 = 10.0 hours. Then residual = actual - predicted = y - y-hat = 8.5 - 10.0 = -1.5 hours (the model overpredicted by 1.5 hours).',
    choiceRationales: [
      'Best answer. First compute y-hat = 14.0 - 0.08(50) = 14.0 - 4.0 = 10.0 hours. Then residual = actual - predicted = y - y-hat = 8.5 - 10.0 = -1.5 hours (the model overpredicted by 1.5 hours).',
      '+1.5 hours computes predicted minus actual (y-hat - y), reversing the required definition residual = actual - predicted.',
      '10.0 hours is the predicted value y-hat at 50% brightness, before subtracting it from the actual value 8.5 hours.',
      '-5.5 hours compares 8.5 to the y-intercept 14.0, which is the prediction at 0% brightness; a residual compares the observed value with the prediction at the laptop\'s own brightness of 50%.',
    ],
    mathCheck: () => {
      const yhat = 14.0 - 0.08 * 50;
      const resid = 8.5 - yhat;
      if (Math.abs(yhat - 10.0) > 1e-12 || Math.abs(resid - (-1.5)) > 1e-12) throw new Error('U5-5.4a residual mismatch');
    },
  },
  {
    topicId: '5.4',
    slice: 'depth',
    practiceId: '4.D',
    cognitiveProcess: 'interpret',
    prompt: 'In a regression predicting apartment rent (dollars) from floor area (sq ft), computer output reports S = 115. What does S = 115 mean in context?',
    choices: [
      'Rent increases by an average of $115 for every additional square foot',
      'Actual apartment rents typically differ from the LSRL predictions by about $115',
      'The standard deviation of apartment floor areas across the sample is 115 sq ft',
      'Exactly 115% of the variation in rent is explained by apartment floor area',
    ],
    answerIndex: 1,
    rationale: 'The standard deviation of the residuals s (reported as S) measures the typical size of the prediction errors (y - y-hat): actual rents typically deviate from the LSRL predicted rents by about $115.',
    choiceRationales: [
      'The average change in rent per additional square foot is the regression slope b, not the residual standard deviation S.',
      'Best answer. The standard deviation of the residuals s (reported as S) measures the typical size of the prediction errors (y - y-hat): actual rents typically deviate from the LSRL predicted rents by about $115.',
      'S is measured in the units of the response, dollars of rent, because it summarizes the residuals; the spread of floor areas would be reported in square feet and describes x, not prediction error.',
      'The share of variation explained is r-squared, which can never exceed 100%; S is a different quantity, the typical size of a residual, measured in dollars.',
    ],
  },
  {
    topicId: '5.4',
    slice: 'depth',
    practiceId: '4.B',
    cognitiveProcess: 'calculate',
    prompt: 'A small data set of 5 observations is fit with a least-squares regression line. Four of the residuals are -3.2, +1.8, +4.5, and -2.1. What must the fifth residual equal?',
    choices: [
      '+1.0, so the sum of all five residuals equals +2.0',
      '0.0, because the fifth observation always lies on the regression line',
      '-1.0, because the residuals of any LSRL always sum to exactly 0',
      'Cannot be determined without knowing the slope and intercept of the line',
    ],
    answerIndex: 2,
    rationale: 'A fundamental property of least-squares regression with an intercept is sum(y - y-hat) = 0. Since -3.2 + 1.8 + 4.5 - 2.1 = +1.0, the fifth residual must be -1.0.',
    choiceRationales: [
      'Adding +1.0 would make the sum of residuals +2.0, violating the least-squares property that residuals sum to 0.',
      'Setting the fifth residual to 0 leaves the sum at +1.0 rather than 0; no individual point is forced to lie on the line.',
      'Best answer. A fundamental property of least-squares regression with an intercept is sum(y - y-hat) = 0. Since -3.2 + 1.8 + 4.5 - 2.1 = +1.0, the fifth residual must be -1.0.',
      'The zero-sum property of residuals holds for every LSRL with an intercept without needing the slope or intercept values.',
    ],
    mathCheck: () => {
      const sum4 = -3.2 + 1.8 + 4.5 - 2.1;
      const fifth = -sum4;
      if (Math.abs(sum4 - 1.0) > 1e-12 || Math.abs(fifth - (-1.0)) > 1e-12) throw new Error('U5-5.4c residual sum=0 mismatch');
    },
  },
  {
    topicId: '5.4',
    slice: 'transfer',
    practiceId: '4.B',
    cognitiveProcess: 'explain',
    prompt: 'A scatterplot has a positive linear cloud between x = 10 and x = 30. One extra point lies at x = 80, far below the trend line (pulling the right end of the line downward). How does this influential point affect the LSRL slope and correlation r?',
    choices: [
      'It pulls the slope downward toward zero (or negative) and weakens r toward zero',
      'It leaves the slope unchanged while increasing r closer to +1.00',
      'It increases the slope sharply while decreasing the standard deviation of x',
      'It has zero effect on the slope because it lies far to the right of x-bar',
    ],
    answerIndex: 0,
    rationale: 'A high-leverage point far to the right that sits far below the positive trend acts like a downward lever on the right end of the LSRL, pulling the slope down and weakening the positive correlation r.',
    choiceRationales: [
      'Best answer. A high-leverage point far to the right that sits far below the positive trend acts like a downward lever on the right end of the LSRL, pulling the slope down and weakening the positive correlation r.',
      'Only a high-leverage point lying directly along the existing positive trend leaves the slope unchanged and strengthens r; sitting far below the trend pulls the line down and weakens r.',
      'Pulling the right side of the line downward decreases (not increases) the slope, and adding an extreme x = 80 increases (not decreases) s_x.',
      'Points far from x-bar have the highest leverage and exert the strongest pull on the regression slope.',
    ],
  },
  {
    topicId: '5.4',
    slice: 'transfer',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'After transforming nonlinear growth data, an analyst fits log10(y-hat) = 1.20 + 0.30x, where x is weeks elapsed. What is the predicted value of y when x = 6 weeks?',
    choices: [
      '3.00, reporting log10(y-hat) directly without back-transforming',
      '1,000, back-transforming 10^(1.20 + 0.30 * 6) = 10^3.00',
      '20.09, using e^3.00 instead of base-10 exponentiation 10^3.00',
      '30.0, multiplying 10 by 3.00 instead of raising 10 to the 3rd power',
    ],
    answerIndex: 1,
    rationale: 'At x = 6, log10(y-hat) = 1.20 + 0.30(6) = 1.20 + 1.80 = 3.00. Back-transforming from base-10 logarithm gives y-hat = 10^3.00 = 1,000.',
    choiceRationales: [
      '3.00 is the predicted log10(y), not the predicted value of y in original units; you must compute 10^3.00.',
      'Best answer. At x = 6, log10(y-hat) = 1.20 + 0.30(6) = 1.20 + 1.80 = 3.00. Back-transforming from base-10 logarithm gives y-hat = 10^3.00 = 1,000.',
      '20.09 = e^3.00 undoes a natural logarithm, but this model uses log10, so the back-transformation must use base 10; mixing the two bases gives a prediction that is off by a large factor.',
      '30.0 multiplies 10 by 3, but undoing a base-10 logarithm means raising 10 to the power 3.00; a logarithm is an exponent, so the inverse operation is exponentiation, not multiplication.',
    ],
    mathCheck: () => {
      const logy = 1.20 + 0.30 * 6;
      const yhat = Math.pow(10, logy);
      if (Math.abs(logy - 3.0) > 1e-12 || Math.abs(yhat - 1000) > 1e-9) throw new Error('U5-5.4e log10 transform mismatch');
    },
  },
  {
    topicId: '5.4',
    slice: 'transfer',
    practiceId: '4.A',
    cognitiveProcess: 'interpret',
    prompt: 'A residual plot of a linear model shows residuals scattered randomly above and below zero with no curvature, but their vertical spread shrinks tightly at small x and widens noticeably at large x. What does this indicate?',
    choices: [
      'A linear model is completely invalid because the points follow a parabola',
      'The equal-variance (homoscedasticity) condition is violated, so prediction precision worsens as x grows',
      'The correlation r must be negative because the residuals spread outward to the right',
      'The residuals no longer sum to zero when vertical spread varies across x',
    ],
    answerIndex: 1,
    rationale: 'Random scatter around zero supports linearity, but a funnel/fanning shape shows non-constant residual variance (heteroscedasticity), meaning predictions become less precise at larger x and slope inference conditions are violated.',
    choiceRationales: [
      'No curvature appears around zero, so the issue is unequal spread (fanning), not a parabolic nonlinear form.',
      'Best answer. Random scatter around zero supports linearity, but a funnel/fanning shape shows non-constant residual variance (heteroscedasticity), meaning predictions become less precise at larger x and slope inference conditions are violated.',
      'A residual plot removes the linear trend and does not determine whether the original correlation r was positive or negative.',
      'For any least-squares line with an intercept, residuals always sum to zero even when variance fans out.',
    ],
  },

  // Topic 5.5 (6 items: 3 depth, 3 transfer)
  {
    topicId: '5.5',
    slice: 'depth',
    practiceId: '3.B',
    cognitiveProcess: 'calculate',
    prompt: 'Regression output for n = 22 cities predicting bike commuters from bike-lane miles gives: BikeLanes Coef = 4.20, SE Coef = 1.05. What are the test statistic t and degrees of freedom for testing H0: beta1 = 0?',
    choices: [
      't = 4.00 with df = 21, using n - 1 instead of n - 2 for regression slope',
      't = 0.25 with df = 20, dividing SE Coef by the slope coefficient',
      't = 4.00 with df = 20, computed as (4.20 - 0) / 1.05 with df = n - 2',
      't = 4.41 with df = 20, multiplying Coef and SE Coef instead of dividing',
    ],
    answerIndex: 2,
    rationale: 'For inference on a regression slope, t = (b - 0) / SE_b = 4.20 / 1.05 = 4.00, and degrees of freedom equal n - 2 = 22 - 2 = 20 (estimating both intercept and slope).',
    choiceRationales: [
      'Simple linear regression estimates two parameters (intercept and slope), so df = n - 2 = 20, not n - 1 = 21.',
      '0.25 = 1.05 / 4.20 inverts the test statistic formula; t divides the slope estimate by its standard error.',
      'Best answer. For inference on a regression slope, t = (b - 0) / SE_b = 4.20 / 1.05 = 4.00, and degrees of freedom equal n - 2 = 22 - 2 = 20 (estimating both intercept and slope).',
      '4.41 = 4.20 * 1.05 multiplies the slope by its standard error; a t statistic counts how many standard errors the estimate lies from 0, so the slope must be divided by SE Coef.',
    ],
    mathCheck: () => {
      const t = 4.20 / 1.05;
      const df = 22 - 2;
      if (Math.abs(t - 4.0) > 1e-12 || df !== 20) throw new Error('U5-5.5a slope t-stat mismatch');
    },
  },
  {
    topicId: '5.5',
    slice: 'depth',
    practiceId: '4.D',
    cognitiveProcess: 'calculate',
    prompt: 'For n = 18 observations, regression output shows slope b = 2.60 and SE_b = 0.40. Using t* = 2.120 (df = 16), what is the 95% confidence interval for the true population slope beta1?',
    choices: [
      '(1.75, 3.45), computed as 2.60 +/- 2.120 * 0.40',
      '(2.20, 3.00), adding and subtracting only one standard error 0.40',
      '(2.40, 2.80), dividing SE_b by sqrt(18) a second time',
      '(1.82, 3.38), using z* = 1.96 instead of t* = 2.120 for df = 16',
    ],
    answerIndex: 0,
    rationale: 'The confidence interval for true slope beta1 is b +/- t* * SE_b = 2.60 +/- 2.120(0.40) = 2.60 +/- 0.848 = (1.752, 3.448), or (1.75, 3.45).',
    choiceRationales: [
      'Best answer. The confidence interval for true slope beta1 is b +/- t* * SE_b = 2.60 +/- 2.120(0.40) = 2.60 +/- 0.848 = (1.752, 3.448), or (1.75, 3.45).',
      '(2.20, 3.00) adds and subtracts only one standard error, which gives roughly 68% confidence; a 95% interval for the slope multiplies SE_b by the critical value t* = 2.120.',
      'SE_b from regression output already incorporates sample size n; dividing by sqrt(18) again is an error.',
      '(1.82, 3.38) uses z* = 1.96 rather than the t-distribution critical value t* = 2.120 at df = n - 2 = 16.',
    ],
    mathCheck: () => {
      const me = 2.120 * 0.40;
      const lo = 2.60 - me, hi = 2.60 + me;
      if (Math.abs(lo - 1.752) > 1e-4 || Math.abs(hi - 3.448) > 1e-4) throw new Error('U5-5.5b slope CI mismatch');
    },
  },
  {
    topicId: '5.5',
    slice: 'depth',
    practiceId: '4.G',
    cognitiveProcess: 'verify',
    prompt: 'Before conducting a t-test for the slope of a population regression line, an analyst checks the LINE conditions. Which check corresponds to the "N" (Normal) condition?',
    choices: [
      'The explanatory x-values must follow a Normal bell curve across the sample',
      'At each fixed x, response values y (and residuals) are approximately Normal',
      'The sample size n must be at least 100 observations for every regression line',
      'The correlation coefficient r must be negative before running a t-test on slope',
    ],
    answerIndex: 1,
    rationale: 'In the LINE conditions (Linear, Independent, Normal, Equal SD), "Normal" requires that for each fixed x, y varies Normally around the true line—checked in practice by verifying that a graph of the residuals shows no strong skew or outliers.',
    choiceRationales: [
      'The x-values do not need to be Normally distributed (in experiments, x-values are often evenly spaced constants); normality applies to the vertical residuals/y-values at each x.',
      'Best answer. In the LINE conditions (Linear, Independent, Normal, Equal SD), "Normal" requires that for each fixed x, y varies Normally around the true line—checked in practice by verifying that a graph of the residuals shows no strong skew or outliers.',
      'Small samples can still use regression slope t-inference if residuals appear roughly symmetric without strong skew or outliers.',
      'Slope t-tests apply equally to positive and negative slopes; the sign of r is unrelated to the Normal condition.',
    ],
  },
  {
    topicId: '5.5',
    slice: 'transfer',
    practiceId: '4.B',
    cognitiveProcess: 'compare',
    prompt: 'Model 1 predicts student height (cm) from arm span (cm) with r-squared = 0.85 and s = 3.2 cm. Model 2 predicts test score from study hours with r-squared = 0.40 and s = 6.5 points. Which statement correctly distinguishes r-squared from s?',
    choices: [
      'r-squared gives explained y-variability share; s gives typical prediction error in y-units',
      'Both r-squared and s are unitless numbers constrained between 0 and 1',
      'r-squared is measured in response units, while s is expressed as a percentage',
      'A smaller value of s always guarantees a smaller value of r-squared',
    ],
    answerIndex: 0,
    rationale: 'r-squared is a unitless proportion (between 0 and 1) of response variance explained by the linear model on x, whereas s has the same units as y and describes typical residual magnitude.',
    choiceRationales: [
      'Best answer. r-squared is a unitless proportion (between 0 and 1) of response variance explained by the linear model on x, whereas s has the same units as y and describes typical residual magnitude.',
      'Only r-squared is unitless and bounded between 0 and 1; s carries the measurement units of y and can be any nonnegative number.',
      'This reverses the two statistics: r-squared is the unitless proportion/percentage, while s is measured in response units.',
      'A smaller residual SD s reflects tighter fit around the line and—for fixed total spread in y—corresponds to a larger (not smaller) r-squared.',
    ],
  },
  {
    topicId: '5.5',
    slice: 'transfer',
    practiceId: '4.G',
    cognitiveProcess: 'interpret',
    prompt: 'A regression t-test for H0: beta1 = 0 vs. Ha: beta1 > 0 predicting crop yield from rainfall yields t = 2.85 and a computer-reported two-sided P = 0.010. What is the correct one-sided p-value and conclusion at alpha = 0.05?',
    choices: [
      'p-value = 0.020; fail to reject H0 because doubling 0.010 weakens evidence',
      'p-value = 0.010; fail to reject H0 because two-sided output cannot test Ha: beta1 > 0',
      'p-value = 0.005; reject H0, finding convincing evidence of a positive linear relationship',
      'p-value = 0.995; fail to reject H0 because t = 2.85 is in the upper tail',
    ],
    answerIndex: 2,
    rationale: 'Standard computer regression output reports two-sided p-values for Ha: beta1 != 0. Because t = +2.85 matches the direction of Ha: beta1 > 0, the one-sided p-value is 0.010 / 2 = 0.005 < 0.05, so we reject H0.',
    choiceRationales: [
      'Doubling 0.010 moves the wrong direction; converting a two-sided computer P-value to a matching one-sided alternative halves it to 0.005.',
      'Computer two-sided P-values are routinely halved when the sample slope matches a one-sided alternative, and 0.010 < 0.05 would still reject H0 anyway.',
      'Best answer. Standard computer regression output reports two-sided p-values for Ha: beta1 != 0. Because t = +2.85 matches the direction of Ha: beta1 > 0, the one-sided p-value is 0.010 / 2 = 0.005 < 0.05, so we reject H0.',
      '0.995 = 1 - 0.005 would apply only if the observed slope were negative (-2.85) in the opposite direction of Ha: beta1 > 0.',
    ],
    mathCheck: () => {
      const pOneSided = 0.010 / 2;
      if (Math.abs(pOneSided - 0.005) > 1e-12) throw new Error('U5-5.5e one-sided p mismatch');
    },
  },
  {
    topicId: '5.5',
    slice: 'transfer',
    practiceId: '4.G',
    cognitiveProcess: 'interpret',
    prompt: 'A 95% confidence interval for the population regression slope beta1 predicting energy usage (kWh) from outdoor temperature (degrees F) is (1.4, 2.8) kWh per degree F. Which interpretation is correct?',
    choices: [
      'We are 95% confident that every home increases energy use by 1.4 to 2.8 kWh per degree F',
      'We are 95% confident that mean energy usage increases by between 1.4 and 2.8 kWh for each additional degree F',
      'There is a 95% chance that the sample slope b falls between 1.4 and 2.8 kWh per degree F',
      'Between 1.4% and 2.8% of the variation in energy usage is explained by outdoor temperature',
    ],
    answerIndex: 1,
    rationale: 'A confidence interval for beta1 estimates the true population slope—the mean change in response (kWh) per 1-unit increase in the explanatory variable (1 degree F).',
    choiceRationales: [
      'The slope interval estimates the average rate of change across the population, not the exact change for every individual home.',
      'Best answer. A confidence interval for beta1 estimates the true population slope—the mean change in response (kWh) per 1-unit increase in the explanatory variable (1 degree F).',
      'The observed sample slope b = 2.1 is already known to be the midpoint of the interval; the interval estimates the unknown population slope beta1.',
      'The fraction of explained variation is r-squared, whereas (1.4, 2.8) estimates the regression slope in kWh per degree F.',
    ],
    mathCheck: () => {
      const b = (1.4 + 2.8) / 2;
      if (Math.abs(b - 2.1) > 1e-12) throw new Error('U5-5.5f slope CI center check');
    },
  },
];

module.exports = { UNIT5_ITEMS };
