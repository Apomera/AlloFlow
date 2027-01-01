'use strict';

// Read the notation without solving the question. Keep the symbols alongside
// each reading so the build can catch a question that has since been revised.
const math = {
  'hiset-044': [['3.6 x 10^7', '9.0 x 10^5'],
    'The array generates three point six times ten to the seventh power. Each household uses nine times ten to the fifth power. Both amounts are in watt-hours per month.'],
  'hiset-047': [['3(2x - 5) + 4 = 2x + 9'],
    'Three times the quantity two x minus five, plus four, equals two x plus nine.'],
  'hiset-051': [['F = (9/5)C + 32'],
    'F equals nine fifths times C, plus thirty-two.'],
  'hiset-052': [['A = P + Prt'],
    'A equals P plus the product of P, r and t.'],
  'hiset-054': [['E(x) = 3x^2 - 4x + 5', 'E(-2)'],
    'E of x equals three times x squared, minus four x, plus five. Evaluate E of negative two.'],
  'hiset-055': [['-4x + 7 <= 23'],
    'Negative four x plus seven is less than or equal to twenty-three.'],
  'hiset-057': [['C(h) = 65h + 85'],
    'C of h equals sixty-five times h, plus eighty-five.'],
  'acc-049': [['5 + 3(8 − 2^2) ÷ 2'],
    'Five plus three times the quantity eight minus two squared, divided by two. The division applies to the product.'],
  'acc-057': [['|−9 + 4| − 3(−2)'],
    'Take the absolute value of the sum of negative nine and four. Subtract the product of three and negative two.'],
  'acc-060': [['(−5)^2 − (−5^2)'],
    'Start with the square of negative five. Subtract the negative of the square of five.'],
  'acc-066': [['4(x − 3) + 5 = 2x + 7'],
    'Four times the quantity x minus three, plus five, equals two x plus seven.'],
  'acc-068': [['x + y = 14 and 2x − y = 10'],
    'The first equation says x plus y equals fourteen. The second says two x minus y equals ten.'],
  'acc-071': [['6x − 2(3x − 5) + 4'],
    'Six x minus twice the quantity three x minus five, plus four.'],
  'acc-072': [['(18a^5 b^2) / (6a^2 b^5)'],
    'The numerator is eighteen times a to the fifth power times b squared. The denominator is six times a squared times b to the fifth power. Both a and b are nonzero.'],
  'acc-073': [['(2x − 3)^2'],
    'Square the entire quantity two x minus three.'],
  'acc-074': [['3x^2 − 27'],
    'Three times x squared, minus twenty-seven.'],
  'acc-075': [['27^(2/3) × 4^(−1/2)'],
    'Twenty-seven raised to the power of two thirds, times four raised to the power of negative one half.'],
  'acc-081': [['x^2 − 7x + 12 = 0'],
    'X squared minus seven x plus twelve equals zero.'],
  'acc-082': [['2x^2 + 5x − 3 = 0'],
    'Twice x squared plus five x minus three equals zero.'],
  'acc-083': [['h(t) = −16t^2 + 64t + 5'],
    'H of t equals negative sixteen times t squared, plus sixty-four times t, plus five.'],
  'acc-084': [['D = b^2 − 4ac', 'x^2 + 4x + 9 = 0'],
    'D equals b squared minus four times a times c. The equation is x squared plus four x plus nine equals zero.'],
  'acc-085': [['y = a(x − 2)^2 + 5', '(4, 17)'],
    'Y equals a times the square of the quantity x minus two, plus five. The given point is four comma seventeen.'],
  'acc-086': [['f(x) = sqrt(x − 5)'],
    'F of x equals the square root of the quantity x minus five.'],
  'acc-087': [['(x^2 − 16) / (x^2 − 6x + 8)', 'x != 2 and x != 4'],
    'The numerator is x squared minus sixteen. The denominator is x squared minus six x plus eight. X cannot equal two or four.'],
  'acc-088': [['sqrt(3x + 4) = 7'],
    'The square root of the quantity three x plus four equals seven.'],
  'acc-089': [['f^(−1)(x)', 'f(x) = 4x − 7'],
    'Find the inverse of the function f of x equals four x minus seven.'],
  'acc-090': [['3 / (x − 2) = 5 / (x + 4)'],
    'Three divided by the quantity x minus two equals five divided by the quantity x plus four.'],
  'acc-092': [['2^(3x − 1) = 32'],
    'Two raised to the power of the quantity three x minus one equals thirty-two.'],
  'acc-093': [['log_10(25) + log_10(4)'],
    'Log base ten of twenty-five, plus log base ten of four.'],
  'acc-094': [['V(t) = 24000(0.85)^t'],
    'V of t equals twenty-four thousand times zero point eight five raised to the power t.'],
  'acc-095': [['log_5(2x − 3) = 2'],
    'Log base five of the quantity two x minus three equals two.'],
  'acc-097': [['y = −(3/4)x + 6'],
    'Y equals negative three quarters times x, plus six.'],
  'acc-098': [['(x + 3)^2 + (y − 5)^2 = 49'],
    'The square of the quantity x plus three, added to the square of the quantity y minus five, equals forty-nine.'],
  'acc-100': [['cos(60°) = 1/2'],
    'The cosine of sixty degrees equals one half.'],
};

const examples = {
  'casas-009': 'For this practice form, a weekday box means you can work the whole shift every Monday through Friday. Weekends have their own box.',
  'casas-057': 'This is a sample health plan. Use the rules in this example to answer.',
  'casas-060': 'This bulletin is a practice example. Check your own notice or ask the program about a real deadline.',
};

function questionSupport(id, prompt) {
  if (examples[id]) return { practiceNote: examples[id] };
  if (!math[id]) return {};
  const [expressions, mathReading] = math[id];
  if (!expressions.every(part => prompt.includes(part))) {
    throw Error('Review the math reading for ' + id + ' against the current prompt.');
  }
  return { mathReading };
}

module.exports = { questionSupport, math };
