// Exercise the public practice handler. The strict self-grade comparator
// deliberately has a smaller contract than this local coaching path.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

let math, sequence = 0;
beforeAll(() => {
  loadAlloModule(process.env.MATH_REVIEW_HELPERS_MODULE || 'math_helpers_module.js');
  math = window.AlloModules.MathHelpers;
});

function session(options = {}) {
  const id = 'guide-' + (++sequence);
  const deps = {
    mathCheckResults: {}, mathHintData: {}, inlineFeedback: true,
    handleScoreUpdate: vi.fn(), addToast: vi.fn(), onPractice: vi.fn(), warnLog: vi.fn(),
    t: () => '',
    setMathCheckResults(change) { deps.mathCheckResults = change(deps.mathCheckResults); },
    setMathHintData(change) { deps.mathHintData = change(deps.mathHintData); },
    ...options
  };
  const check = async (work, answer, question = 'Find the measurement.') => {
    await math.handleCheckMathWork(id, 'a', question, answer, [], work, deps);
    return deps.mathCheckResults[id]?.a;
  };
  return { id, deps, check };
}

describe('measurements in practice', () => {
  it.each([
    ['0.6 mL', '0.6 ml'], ['40 m²', '40', 'How many square meters are there?'],
    ['3 mi/h', '3', 'How many miles per hour?'],
    ['26 ft', '26 feet'], ['26.00 feet', '26 ft'], ['4 centimeters', '4 cm'],
    ['4cm', '4 centimetres'], ['٤ سم', '4 cm'], ['4 centímetros', '4 centimetres'],
    ['40 ft²', '40 square feet'], ['40 sq. ft.', '40 square feet'], ['40 feet squared', '40 ft^2'],
    ['٦٠ in³', '60 cubic inches'], ['72cm^3', '72 cubic cm'], ['28 units³', '28 cubic units'],
    ['72 cm^{3}', '72 cubic cm'], ['3/2 m²', '1.5 square meters'],
    ['25 dollars', '$25'], ['$1200.00', '$1,200'], ['50 mph', '50 miles per hour'],
    ['$15/hr', '15 dollars per hour'], ['$0.30/oz', '$0.30 per ounce'],
    ['0,30 dollars per oz', '$0.30 per ounce'], ['1/4 kg', '250/1000 kilogram'],
    ['9,007,199,254,740,993 cm', '9007199254740993 centimeters'],
    ['1/40 km', '0.025', 'Give the exact distance in kilometers.'],
    ['0,025 km', '0.025', 'Give the exact distance in kilometres.'],
    ['٠٫٦ كم', '0.6', 'How many kilometers are left to walk?'],
    ['0.6 kilómetros', '0.6', '¿Cuántos kilómetros faltan?']
  ])('recognizes %s for %s without asking a service', async (work, key, prompt) => {
    const { check, deps } = session({ callGemini: vi.fn() });
    expect(await check(work, key, prompt)).toMatchObject({ verdict: 'correct', score: 100, checked: true, xpEarned: 10 });
    expect(deps.callGemini).not.toHaveBeenCalled();
    expect(deps.handleScoreUpdate).toHaveBeenCalledOnce();
    expect(math.restoresExactMathPractice(work, key, prompt || 'Find the measurement.')).toBe(true);
    expect((await check(work, key, prompt)).xpEarned).toBe(0);
    expect(deps.handleScoreUpdate).toHaveBeenCalledOnce();
  });

  it.each([
    ['50 mi', '50', 'How many miles per hour?'], ['42 h', '42', 'How many hours per week?'],
    ['25 ML', '25 mL'], ['25 mg', '25 Mg'], ['3 M²', '3 m²'],
    ['40 ft', '40 square feet'], ['40 ft²', '40 cubic feet'], ['10 cm³', '10 square cm'],
    ['4 cm', '4 m'], ['4 in', '4 hours'], ['700 g', '700 kg'], ['0.30 oz', '$0.30 per ounce'],
    ['15 dollars', '15 dollars per hour'], ['50 mph', '50 km/h'], ['50 mi', '50 miles per hour'],
    ['9007199254740992 cm', '9007199254740993 cm'], ['1/0 ft', '1 foot'], ['1,20 km', '120 km'],
    ['25% km', '0.25 km'], ['40 ft2', '40 square feet'], ['0.4 + 0.2 km', '0.6 km'],
    ['I tried 4 cm but got 5 cm', '4 cm'], ['4 cm² extra', '4 square centimeters'],
    ['4 cm/h/h', '4 cm per hour'], ['40 ft³²', '40 cubic feet'], ['40 sq ft²', '40 square feet'],
    ['15', '$15'], ['20', '20 feet'], ['x=3cm', '3 cm'], ['4 y', '4 yd'],
    ['1/40 km', '0.025', 'What is the value?'], ['0.025 mi', '0.025', 'Give the answer in km.'],
    ['3 km', '3', 'A 6 km trail has two parts. How many parts?'],
    ['4/6 m', '2/3 m', 'Simplify the fraction.'], ['1/2 cm', '0.5 cm', 'Convert to a decimal.']
  ])('does not grant credit for %s against %s', async (work, key, prompt) => {
    const { check, deps } = session();
    const result = await check(work, key, prompt);
    expect(result.verdict).not.toBe('correct');
    expect(result.xpEarned).toBe(0);
    expect(deps.handleScoreUpdate).not.toHaveBeenCalled();
    expect(math.restoresExactMathPractice(work, key, prompt || 'Find the measurement.')).toBe(false);
  });

  it('distinguishes length, area and volume without printing the answer', async () => {
    const { check } = session();
    const result = await check('40 ft', '40 square feet', 'How much grass covers the yard?');
    expect(result).toMatchObject({ checked: true, verdict: 'incorrect', score: 0 });
    expect(result.feedback).toMatch(/length|area|volume/i);
    expect(result.feedback).not.toMatch(/40|feet|ft/);
    expect((await check('0.4 cm', '4 centimeters')).feedback).toMatch(/decimal point|place value/i);
    expect((await check('4/6 m', '2/3 m', 'Simplify.')).feedback).toMatch(/requested form/i);
  });

  it('keeps the assessment and generic numeric contracts unchanged', () => {
    expect(math.areMathAnswersEquivalent('26 ft', '26 feet')).toBe(false);
    expect(math.areMathAnswersEquivalent('0.025 km', '0.025')).toBe(false);
    expect(math.gradeMathSelfAssessment([{ id: 'a', answer: '4 cm' }], { a: '4 meters' }).score).toBe(0);
    expect(math.unitLinePosition('3/8 km', 8)).toBeNull();
  });
});

describe('separating object counts and variables from measurements', () => {
  it.each([
    ['24', '24 markers', 'There are 4 tables. Each table has 6 markers. How many markers are there in all?'],
    ['24', '24 chairs', 'A classroom has 3 rows of chairs with 8 chairs in each row. How many chairs is that?'],
    ['٢٤', '24 juice boxes', 'Juice boxes come in packs of 4. You buy 6 packs. How many juice boxes do you have?'],
    ['24', '24 lápices', 'Hay cuatro cajas de seis lápices. ¿Cuántos lápices hay en total?'],
    ['٤', '4 تفاحات', 'وضعت تفاحات على الطبق. ما عدد التفاحات؟'],
  ])('accepts a whole number for the repeated object in %s / %s', async (work, key, prompt) => {
    const { check, deps } = session();
    expect(math.practiceAnswerKind(key, prompt)).toBe('number');
    expect(await check(work, key, prompt)).toMatchObject({ verdict: 'correct', checked: true });
    expect(math.restoresExactMathPractice(work, key, prompt)).toBe(true);
    expect(math.restoresExactMathPractice('23', key, prompt)).toBe(false);
    expect(deps.handleScoreUpdate).toHaveBeenCalledOnce();
    expect(math.areMathAnswersEquivalent(work, key)).toBe(false);
  });

  it.each([
    ['24', '24 markers', 'How many markers? Include the unit.'],
    ['24', '24 markers', 'Count the markers. How many markers are there? Explain.'],
    ['24', '24 pencils', 'There are 24 markers and pencils. How many markers are there?'],
    ['24 chairs', '24 markers', 'There are four groups of markers. How many markers are there?'],
    ['24', '24 miles', 'The map shows miles. How many miles are there?'],
    ['24', '24 apples per basket', 'Share the apples. How many apples per basket are there?'],
    ['24', '24 chairs', 'The room has chairs. How many chairs are there and how many tables?'],
    ['4 meters', '4m', 'Simplify the expression 2m + 2m.'],
    ['4 grams', '4g', 'Write an expression for four times g.'],
    ['4 square meters', '4 m²', 'Combine like terms.'],
    ['4 seconds', '4s', 'Simplifica la expresión.'],
    ['4 hours', '4h', 'اكتب التعبير الجبري.'],
    ['3 m', '3', 'How many M are there?'],
    ['3 mg', '3', 'Give the result in Mg.'],
    ['3 m', '3', 'How many m² are there?'],
  ])('never reinterprets %s as %s without sufficient evidence', async (work, key, prompt) => {
    const { check, deps } = session();
    expect((await check(work, key, prompt)).verdict).not.toBe('correct');
    expect(math.restoresExactMathPractice(work, key, prompt)).toBe(false);
    expect(deps.handleScoreUpdate).not.toHaveBeenCalled();
  });

  it('keeps exact algebra answers and explicit measures distinct', async () => {
    const prompt = 'Write an expression for four times m.';
    expect(math.practiceAnswerKind('4m', prompt)).toBe('text');
    expect(await session().check('4m', '4m', prompt)).toMatchObject({ verdict: 'correct' });
    expect(await session().check('4 meters', '4m', 'Find the length.')).toMatchObject({ verdict: 'correct' });
    expect(await session().check('4 m²', '4', 'How many m² are there?')).toMatchObject({ verdict: 'correct' });
    expect(math.practiceAnswerKind('4 m', 'How far?')).toBe('measurement');
  });
});

describe('responses that cannot be scored locally', () => {
  it.each([
    ['One fourth. Each piece of the same whole is larger.', '1/4 is bigger', 'Which is bigger? Explain using pieces.'],
    ['1/4 is bigger', '1/4 is bigger', 'Which is bigger? Explain using pieces.'],
    ['We get 5 groups of 4.', '20', 'Explain your steps.'], ['20', '20', 'Explain how you got the answer.'],
    ['No', 'No — it is not proportional', 'Is the table proportional? Explain.'],
    ['20', '20', 'Justifica tu respuesta.'], ['٢٠', '20', 'اشرح كيف عرفت.'],
    ['y=2x+3', 'y=3+2x', 'Write an equation.'], ['.25, .5, .75', '1/4, 2/4, 3/4', 'Put them in order.'],
    ['28 ft, 49 square feet', 'Perimeter 28 feet, area 49 square feet', 'Find the perimeter and the area.'],
    ['0.4 - 0.375 = 0.025', '0.025', 'Find the difference.'],
    ['100 cm', '1 meter', 'How long?'], ['26', '26 feet', 'How far?'], ['4 feet', '4', 'How long?'],
    ['A triangle', '', 'Which shape?']
  ])('leaves %s for comparison without a score or a completed check', async (work, key, prompt) => {
    const { check, deps } = session();
    const result = await check(work, key, prompt);
    expect(result).toMatchObject({ verdict: 'review', score: null, xpEarned: 0, checked: false, checking: false });
    expect(result.feedback.length).toBeGreaterThan(20);
    expect(result.nonEffort).toBeUndefined();
    expect(deps.addToast).not.toHaveBeenCalled();
    expect(deps.handleScoreUpdate).not.toHaveBeenCalled();
    expect(deps.onPractice).not.toHaveBeenCalled();
    expect(math.restoresExactMathPractice(work, key, prompt)).toBe(false);
  });

  it('keeps previous support and checks a revision exactly once', async () => {
    const { check, deps } = session({ practice: { solutionViewed: true, hintsUsed: 1, checked: false } });
    const answer = await check('I used 10 and added the rest.', '13');
    expect(answer).toMatchObject({ score: null, solutionViewed: true, hintsUsed: 1, xpEarned: 0 });
    expect(await check('13', '13')).toMatchObject({ verdict: 'correct', score: 100, xpEarned: 3 });
    expect(deps.onPractice).toHaveBeenCalledOnce();
  });

  it('keeps ordinary numeric errors and clear non-attempts distinct', async () => {
    const { check, deps } = session();
    expect(await check('5', '6', 'Solve.')).toMatchObject({ verdict: 'incorrect', checked: true, score: 0 });
    expect(await check('idk', 'A worked example', 'Explain how you know.')).toMatchObject({ nonEffort: true });
    expect(deps.onPractice).toHaveBeenCalledTimes(2);
  });
});
