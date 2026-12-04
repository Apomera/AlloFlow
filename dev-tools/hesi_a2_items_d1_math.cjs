#!/usr/bin/env node
'use strict';

// HESI A2 — Domain 1: Mathematics (60 original items: HESI1.1=15, HESI1.2=15, HESI1.3=15, HESI1.4=15)
// Every item includes a deterministic Node `verify()` routine and balanced concise answer length.

const { romanToInt } = require('./hesi_a2_blueprint.cjs');

function mk(topicId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  return {
    unit: 1,
    topicId,
    practiceId: 'HESI-P1',
    difficulty,
    cognitiveProcess: difficulty === 'foundational' ? 'apply' : 'analyze',
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    verify,
  };
}

const HESI_ITEMS_D1 = [
  // =========================================================================
  // HESI1.1 Whole Numbers, Fractions, Mixed Numbers, Decimals & Percents (15)
  // =========================================================================
  mk('HESI1.1', 'foundational',
    'A pharmacy technician combines two partial stock bottles containing `2 3/4` ounces and `1 5/8` ounces of liquid potassium supplement. What is the exact combined volume in ounces?',
    '`4 3/8` ounces',
    [
      '`3 8/12` ounces adding numerators and denominators directly',
      '`3 3/8` ounces forgetting to carry the improper fraction',
      '`4 1/4` ounces misconverting three-fourths into five-eighths',
    ],
    'Convert to a common denominator of `8` first: `2 3/4 = 2 6/8`; adding `2 6/8 + 1 5/8 = 3 11/8`, and converting `11/8 = 1 3/8` carries `1` whole ounce to yield `4 3/8` ounces.',
    [
      'denominators are never added together when summing fractions (`4 + 8 != 12`).',
      '`11/8` equals `1 3/8`, which adds `1` whole ounce to `3` to yield `4 3/8`.',
      '`3/4` equals `6/8` rather than `5/8`, so the sum exceeds `4 1/4`.',
    ],
    () => Math.abs((2.75 + 1.625) - (4 + 3 / 8)) < 1e-9),

  mk('HESI1.1', 'foundational',
    'Before surgery, a stock bottle holds `5 1/3` liters of sterile irrigation saline, and the surgical team uses `2 3/4` liters. How much sterile saline remains?',
    '`2 7/12` liters',
    [
      '`3 5/12` liters subtracting without borrowing from the five',
      '`2 1/2` liters rounding both fractions to nearest halves',
      '`3 7/12` liters forgetting to reduce five to four after borrowing',
    ],
    'Using LCD `12`, `5 1/3 = 5 4/12 = 4 16/12` and `2 3/4 = 2 9/12`; subtracting `4 16/12 - 2 9/12` leaves `2 7/12` liters.',
    [
      'reversing `9/12 - 4/12` instead of borrowing `12/12` yields an incorrect fraction and whole part.',
      'exact fraction subtraction is required on HESI A2 (`7/12 = 0.583`, not `0.5`).',
      'borrowing `1` whole liter from `5` reduces the whole number to `4` before subtracting `2`.',
    ],
    () => Math.abs(((16 / 3) - 2.75) - (31 / 12)) < 1e-9),

  mk('HESI1.1', 'moderate',
    'A scored tablet order requires `1 1/2` tablets per dose, and the medication cart holds `13 1/2` tablets. How many complete doses are available in the cart?',
    '`9` complete doses',
    [
      '`20 1/4` doses multiplying instead of dividing by the dose',
      '`8` complete doses dropping the half-tablet remainder early',
      '`12` complete doses subtracting one and one-half from the total',
    ],
    'Divide total supply by dose size using improper fractions: `13 1/2 ÷ 1 1/2 = (27/2) ÷ (3/2) = (27/2) × (2/3) = 9` complete doses.',
    [
      '`13.5 × 1.5 = 20.25` multiplies supply by dose rather than dividing.',
      '`27/2 ÷ 3/2` divides evenly into `9` with zero remainder.',
      '`13.5 - 1.5 = 12` subtracts a single dose instead of dividing into equal doses.',
    ],
    () => (13.5 / 1.5) === 9),

  mk('HESI1.1', 'moderate',
    'A nutrition protocol provides `2 2/5` grams of protein per scoop of modular powder. If a patient receives `3 3/4` scoops across tube feedings today, how many grams of protein were delivered?',
    '`9` grams',
    [
      '`6 3/20` grams multiplying whole numbers and fractions separately',
      '`8 1/2` grams miscalculating twelve-fifths times fifteen-fourths',
      '`6 3/20` ounces confusing addition with mixed-number multiplication',
    ],
    'Convert both mixed numbers to improper fractions before multiplying: `2 2/5 = 12/5` and `3 3/4 = 15/4` -> `(12/5) × (15/4) = 180/20 = 9` grams.',
    [
      '`2 × 3 + (2/5 × 3/4) = 6 3/10` skips cross-terms (`2 × 3/4` and `3 × 2/5`)!',
      '`180 ÷ 20` simplifies cleanly to `9` exact grams, not `8 1/2`.',
      'adding or mis-multiplying parts separately omits cross-products and changes units.',
    ],
    () => Math.abs((12 / 5) * (15 / 4) - 9) < 1e-9),

  mk('HESI1.1', 'foundational',
    'Convert the fraction `7/16` into an exact decimal without rounding.',
    '`0.4375`',
    [
      '`0.4625` adding an extra twenty-five thousandths during division',
      '`0.4125` misdividing the third remainder step by sixteen',
      '`0.475` stopping division after three decimal places prematurely',
    ],
    'Dividing numerator by denominator (`7.0000 ÷ 16`): `16 × 4 = 64` (rem `6`), `16 × 3 = 48` (rem `12`), `16 × 7 = 112` (rem `8`), `16 × 5 = 80` -> `0.4375`.',
    [
      '`0.4625 × 16 = 7.4`, which exceeds `7`.',
      '`0.4125 × 16 = 6.6`, which falls below `7`.',
      '`0.475` equals `19/40`, not `7/16`.',
    ],
    () => 7 / 16 === 0.4375),

  mk('HESI1.1', 'foundational',
    'Express the decimal `0.064` as a simplified lowest-terms fraction.',
    '`8/125`',
    [
      '`16/250` leaving a shared factor of two unreduced',
      '`64/100` using hundredths instead of thousandths place value',
      '`4/625` dividing the numerator by sixteen and denominator by two',
    ],
    '`0.064` reaches the thousandths place (`64/1000`); dividing both numerator and denominator by their greatest common factor `8` yields `8/125`.',
    [
      '`16/250` is equivalent in value but is not simplified to lowest terms (`÷ 2 = 8/125`).',
      '`64/100 = 0.64` (`ten times` larger than `0.064`).',
      '`4/625 = 0.0064` (`ten times` smaller than `0.064`).',
    ],
    () => 8 / 125 === 0.064),

  mk('HESI1.1', 'foundational',
    'A topical lidocaine gel contains `0.35%` active ingredient by weight. How is `0.35%` written as a pure decimal?',
    '`0.0035`',
    [
      '`0.35` dropping the percent symbol without dividing by 100',
      '`0.035` shifting the decimal point only one place left',
      '`35.0` multiplying by 100 instead of dividing by 100',
    ],
    'Percent means "per hundred," so converting a percentage to a decimal divides by `100` (moves the decimal two places left): `0.35 ÷ 100 = 0.0035`.',
    [
      '`0.35` represents `35%`, a hundredfold concentration error.',
      '`0.035` represents `3.5%`, a tenfold error.',
      '`35.0` shifts two places right (`3,500%`) instead of left.',
    ],
    () => Math.abs(0.35 / 100 - 0.0035) < 1e-9),

  mk('HESI1.1', 'moderate',
    'An outpatient physical therapy clinic had `80` scheduled appointments on Monday, and `12` patients canceled. What percentage of scheduled patients **attended** their appointments?',
    '`85%`',
    [
      '`15%` reporting the cancellation rate instead of attendance',
      '`68%` subtracting twelve directly from one hundred percent',
      '`88%` subtracting twelve from one hundred without scaling to 80',
    ],
    'Subtract cancellations first to find patients who attended (`80 - 12 = 68`), then divide by the scheduled baseline (`68 ÷ 80 = 0.85 × 100% = 85%` attendance).',
    [
      '`12 ÷ 80 = 15%` is the *canceled* percentage, whereas the stem asks who *attended* (`100% - 15% = 85%`).',
      '`68` is the raw headcount of attendees, not the percentage out of `100`.',
      '`100 - 12 = 88%` treats `80` appointments as if the denominator were `100`.',
    ],
    () => ((80 - 12) / 80) * 100 === 85),

  mk('HESI1.1', 'moderate',
    'After implementing a sepsis screening bundle, an emergency department reduced average door-to-antibiotic time from `75 minutes` down to `48 minutes`. What is the percent decrease?',
    '`36%`',
    [
      '`56.25%` dividing the twenty-seven-minute drop by forty-eight',
      '`27%` reporting the raw minute difference as a percentage',
      '`64%` computing the remaining ratio `48 / 75` instead of decrease',
    ],
    'Percent decrease divides the change by the **original baseline**: `(75 - 48) ÷ 75 × 100% = 27 ÷ 75 × 100% = 36%`.',
    [
      '`27 ÷ 48 = 56.25%` erroneously divides by the *new* time instead of the original `75`-minute baseline.',
      '`27` minutes is the absolute reduction; dividing by `75` scales it to `36%`.',
      '`48 ÷ 75 = 64%` is the fraction of original time *remaining*, so the reduction is `100% - 64% = 36%`.',
    ],
    () => ((75 - 48) / 75) * 100 === 36),

  mk('HESI1.1', 'moderate',
    'Evaluate the arithmetic expression using strict order of operations (`PEMDAS`): `48 ÷ 6 × 2 + (5 - 2)^2`',
    '`25`',
    [
      '`13` multiplying six by two before dividing forty-eight',
      '`22` multiplying `(5 - 2)` by two instead of squaring it',
      '`34` squaring five before subtracting two inside parentheses',
    ],
    'Parentheses first: `(5 - 2) = 3`; Exponents: `3^2 = 9`; Multiplication & Division **left-to-right**: `48 ÷ 6 = 8`, then `8 × 2 = 16`; Addition: `16 + 9 = 25`.',
    [
      'multiplication does NOT precede division when division appears to the left (`48 ÷ 6 × 2 = 8 × 2 = 16`, not `48 ÷ 12 = 4`).',
      '`3^2 = 3 × 3 = 9`, whereas `3 × 2 = 6` (`16 + 6 = 22`).',
      'operations inside parentheses complete before applying the outer exponent.',
    ],
    () => (48 / 6) * 2 + ((5 - 2) ** 2) === 25),

  mk('HESI1.1', 'foundational',
    'A clinical laboratory purchases `24` boxes of blood-collection needles at `$18.75` per box, receiving a `12%` hospital contract discount on the subtotal. What is the final discounted price?',
    '`$396.00`',
    [
      '`$450.00` reporting the undiscounted gross subtotal',
      '`$54.00` reporting the dollar discount rather than final price',
      '`$438.00` subtracting twelve flat dollars instead of twelve percent',
    ],
    'Gross subtotal `= 24 × $18.75 = $450.00`; applying a `12%` discount leaves `88%` (`0.88 × $450.00 = $396.00`, saving `$54.00`).',
    [
      '`$450.00` omits the `12%` contract discount.',
      '`$54.00` (`$450 × 0.12`) is the amount saved, not the net invoice paid.',
      'a `12%` discount scales proportionally (`$54`), not `$12`.',
    ],
    () => 24 * 18.75 * 0.88 === 396),

  mk('HESI1.1', 'moderate',
    'Place these four clinical lab values in ascending order from **least to greatest**: `3/8`, `0.36`, `2/5`, `37%`',
    '`0.36, 37%, 3/8, 2/5`',
    [
      '`3/8, 0.36, 37%, 2/5` misreading three-eighths as `0.34`',
      '`0.36, 3/8, 37%, 2/5` placing `0.375` below `0.37`',
      '`2/5, 3/8, 37%, 0.36` listing values in descending order',
    ],
    'Convert all four values to decimals: `0.36 = 0.360`, `37% = 0.370`, `3/8 = 0.375`, and `2/5 = 0.400` -> ascending order is `0.36 < 37% < 3/8 < 2/5`.',
    [
      '`3/8 = 0.375`, which is larger than both `0.36` and `0.37`.',
      '`0.375` (`3/8`) is five thousandths greater than `0.370` (`37%`).',
      'this reverses the requested least-to-greatest sequence.',
    ],
    () => 0.36 < 0.37 && 0.37 < 3 / 8 && 3 / 8 < 2 / 5),

  mk('HESI1.1', 'challenging',
    'During a 12-hour shift, `3/8` of the admitted telemetry patients are in normal sinus rhythm, `1/4` have atrial fibrillation, and the remaining `15` patients have sinus tachycardia. How many total patients are on the telemetry unit?',
    '`40` patients',
    [
      '`24` patients multiplying fifteen by eight-fifths incorrectly',
      '`32` patients treating fifteen as half of the telemetry census',
      '`48` patients assuming fifteen represents five-sixteenths',
    ],
    'Combine known fractions: `3/8 + 1/4 = 3/8 + 2/8 = 5/8`, leaving `1 - 5/8 = 3/8` of the unit equal to `15` patients -> `(3/8)N = 15 -> N = 15 × (8/3) = 40` patients.',
    [
      '`15` represents `3/8` (not `5/8`) of the census (`15 × 8/5 = 24` solves the wrong complement).',
      'half of `32` is `16`, and `3/8` of `32` is `12` rather than `15`.',
      '`3/8` of `48` would be `18` sinus-tachycardia patients instead of `15`.',
    ],
    () => 40 * (1 - (3 / 8 + 1 / 4)) === 15),

  mk('HESI1.1', 'foundational',
    'Compute `4.08 × 0.25` without a calculator.',
    '`1.02`',
    [
      '`10.2` misplacing the decimal two digits instead of four',
      '`0.102` shifting the decimal five places to the left',
      '`1.20` multiplying the tenths place instead of hundredths',
    ],
    'Multiplying by `0.25` (`1/4`) divides `4.08` by `4`: `4.08 ÷ 4 = 1.02` (equivalently `408 × 25 = 10,200` with `4` total decimal places -> `1.0200 = 1.02`).',
    [
      '`4 × 0.25` is `1`, so `4.08 × 0.25` must be slightly above `1`, never `10.2`.',
      '`0.102` understates the product tenfold.',
      '`0.08 ÷ 4 = 0.02`, not `0.20`.',
    ],
    () => Math.abs(4.08 * 0.25 - 1.02) < 1e-9),

  mk('HESI1.1', 'moderate',
    'Divide `18.9` by `0.045`.',
    '`420`',
    [
      '`42` shifting the dividend decimal two places instead of three',
      '`4.2` shifting the decimal in only the divisor',
      '`4,200` adding an extra zero after clearing three places',
    ],
    'Shift both decimals `3` places right so the divisor becomes a whole number: `18.9 ÷ 0.045 = 18,900 ÷ 45 = 420` (`45 × 400 = 18,000` and `45 × 20 = 900`).',
    [
      '`42 × 0.045 = 1.89`, tenfold smaller than `18.9`.',
      '`4.2 × 0.045 = 0.189`, a hundredfold too small.',
      '`4,200 × 0.045 = 189`, tenfold too large.',
    ],
    () => Math.abs(18.9 / 0.045 - 420) < 1e-9),

  // =========================================================================
  // HESI1.2 Military Time, Roman Numerals & Temperature Scales (15)
  // =========================================================================
  mk('HESI1.2', 'foundational',
    'Convert the standard time `7:38 p.m.` into four-digit 24-hour military time.',
    '`1938`',
    [
      '`1738` adding ten hours instead of twelve hours',
      '`0738` charting the morning timestamp instead of evening',
      '`2138` adding fourteen hours instead of twelve hours',
    ],
    'For afternoon and evening times from `1:00 p.m.` to `11:59 p.m.`, add `12` to the hour (`7 + 12 = 19`) and keep minutes unchanged -> `1938`.',
    [
      '`1738` corresponds to `5:38 p.m.` (`17 - 12 = 5`).',
      '`0738` represents `7:38 a.m.` on the morning shift.',
      '`2138` corresponds to `9:38 p.m.` (`21 - 12 = 9`).',
    ],
    () => 7 + 12 === 19),

  mk('HESI1.2', 'foundational',
    'A surgical pathology specimen is logged at `0019` military time. What is the equivalent 12-hour standard clock time?',
    '`12:19 a.m.`',
    [
      '`12:19 p.m.` confusing midnight hour `00` with noon `12`',
      '`1:19 a.m.` adding one hour instead of twelve to `00`',
      '`10:19 a.m.` misreading the leading zero as ten',
    ],
    'Military hours `0000` through `0059` represent the first hour after midnight (`12:00 a.m.` to `12:59 a.m.`), so `0019` is `12:19 a.m.`.',
    [
      '`12:19 p.m.` (just after noon) is written as `1219` in 24-hour time.',
      '`1:19 a.m.` is written as `0119`.',
      '`10:19 a.m.` is written as `1019`.',
    ],
    () => 0 + 12 === 12),

  mk('HESI1.2', 'foundational',
    'A discharge prescription is timestamped `1247` on the electronic MAR. What 12-hour clock time does `1247` represent?',
    '`12:47 p.m.`',
    [
      '`12:47 a.m.` confusing noon hour `12` with midnight `00`',
      '`2:47 p.m.` subtracting ten hours from twelve',
      '`12:47` midnight rollover into the next calendar day',
    ],
    'The `1200–1259` block represents the noon hour (`12:00 p.m.–12:59 p.m.`) without subtracting `12`, so `1247` is `12:47 p.m.`.',
    [
      '`12:47 a.m.` is charted as `0047`.',
      '`2:47 p.m.` is charted as `1447`.',
      'midnight rollover starts at `0000`, never `1200`.',
    ],
    () => 12 === 12 && 47 < 60),

  mk('HESI1.2', 'moderate',
    'A nurse initiates a `6`-hour IV magnesium sulfate infusion at `2035` military time. At what 4-digit military time will the infusion finish the next morning?',
    '`0235`',
    [
      '`2635` failing to roll past `2400` at midnight',
      '`0335` adding seven hours instead of six hours',
      '`1435` subtracting six hours instead of adding six hours',
    ],
    'Add `6` hours to `2035 -> 2635`; because a 24-hour day rolls over at `2400`, subtract `2400` (`2635 - 2400 = 0235`, or `2:35 a.m.`).',
    [
      'valid 24-hour timestamps never exceed `2359`.',
      '`20 + 6 - 24 = 2`, giving `0235` rather than `0335`.',
      '`1435` (`2:35 p.m.`) goes backward `6` hours.',
    ],
    () => (20 + 6) % 24 === 2),

  mk('HESI1.2', 'moderate',
    'Blood bank protocol requires completing a packed red blood cell transfusion within `3 hours and 45 minutes` of issue. If the unit is issued at `1350`, what is the latest 4-digit military completion time?',
    '`1735`',
    [
      '`1695` leaving ninety-five minutes uncarried in base-60 time',
      '`1715` carrying sixty minutes as one hundred instead of sixty',
      '`1635` forgetting to carry the extra hour from ninety-five minutes',
    ],
    'Add hours and minutes separately: `13 hr + 3 hr = 16 hr` and `50 min + 45 min = 95 min = 1 hr 35 min` -> `16 hr + 1 hr 35 min = 1735` (`5:35 p.m.`).',
    [
      'minutes cap at `59`; `95 minutes` must carry `60 minutes = 1 hour` leaving `35` minutes.',
      'subtracting `80` instead of `60` from `95` misapplies base-60 clock arithmetic.',
      'dropping the carried hour loses `60` minutes (`1635` is only `2 hr 45 min` after `1350`).',
    ],
    () => {
      const totalMin = 13 * 60 + 50 + (3 * 60 + 45);
      return Math.floor(totalMin / 60) === 17 && (totalMin % 60) === 35;
    }),

  mk('HESI1.2', 'foundational',
    'What Arabic whole number is represented by the Roman numeral `XLIX`?',
    '`49`',
    [
      '`69` reading `XL` as `60` instead of `40`',
      '`59` ignoring the subtractive `X` before `L`',
      '`44` reading `IX` as `4` instead of `9`',
    ],
    'Break the Roman numeral cleanly by decimal place value: subtractive tens `XL` (`50 - 10 = 40`) plus subtractive ones `IX` (`10 - 1 = 9`) equals `49`.',
    [
      '`69` in Roman numerals is `LXIX` (`50 + 10 + 9`).',
      '`59` in Roman numerals is `LIX` (`50 + 9`).',
      '`44` in Roman numerals is `XLIV` (`40 + 4`).',
    ],
    () => romanToInt('XLIX') === 49),

  mk('HESI1.2', 'foundational',
    'Express the Arabic number `94` in standard Roman numerals.',
    '`XCIV`',
    [
      '`LXXXXIV` repeating `X` four consecutive times',
      '`CXIV` placing `X` after `C` to represent `114`',
      '`ICIV` attempting non-standard subtraction across places',
    ],
    'Convert tens and ones place values separately using subtractive Roman pairs: `90 = XC` (`100 - 10`) followed by `4 = IV` (`5 - 1`) produces `XCIV`.',
    [
      'standard Roman notation never repeats `X` four times (`90` is subtractive `XC`).',
      '`CXIV` adds `100 + 10 + 4 = 114`.',
      '`I` subtracts only from `V` and `X`, never `C`.',
    ],
    () => romanToInt('XCIV') === 94),

  mk('HESI1.2', 'moderate',
    'A historical anatomy plaque bears the Roman numeral `MCMXCVIII`. Which year does that numeral represent?',
    '`1998`',
    [
      '`1988` reading `XC` as eighty instead of ninety',
      '`2198` adding `C` and `M` (`100 + 1000`) instead of subtracting',
      '`1993` reading `VIII` as three instead of eight',
    ],
    'Decompose left to right: `M = 1,000` + `CM = 900` (`1,000 - 100`) + `XC = 90` (`100 - 10`) + `VIII = 8` (`5 + 3`) = `1998`.',
    [
      '`1988` would be written `MCMLXXXVIII` (`LXXX = 80`).',
      '`C` preceding `M` subtracts `100` from `1,000` (`900`), not adds.',
      '`VIII = 5 + 3 = 8`, whereas `1993` ends in `III`.',
    ],
    () => romanToInt('MCMXCVIII') === 1998),

  mk('HESI1.2', 'moderate',
    'Cranial nerves IX, X, and XII are tested together during a bedside gag-and-swallow screen. What is the sum `IX + X + XII` in Arabic numerals?',
    '`31`',
    [
      '`33` misreading `IX` as eleven instead of nine',
      '`29` misreading `XII` as ten instead of twelve',
      '`30` dropping one unit from cranial nerve XII',
    ],
    'Translate each cranial-nerve Roman numeral into Arabic form first (`IX = 9`, `X = 10`, and `XII = 12`), then sum `9 + 10 + 12 = 31`.',
    [
      '`XI` is `11`, whereas `IX` (`10 - 1`) is `9`.',
      '`XII` (`10 + 2`) equals `12`, making `9 + 10 + 12 = 31`.',
      '`9 + 10 + 12` equals `31`, not `30`.',
    ],
    () => romanToInt('IX') + romanToInt('X') + romanToInt('XII') === 31),

  mk('HESI1.2', 'foundational',
    'An adult postoperative patient has an oral temperature of `38.5°C`. What is this temperature in degrees Fahrenheit (`°F`)?',
    '`101.3°F`',
    [
      '`69.3°F` forgetting to add thirty-two after multiplying by `1.8`',
      '`99.5°F` multiplying only thirty-seven point five by `1.8`',
      '`126.9°F` adding thirty-two before multiplying by `1.8`',
    ],
    'Apply the Celsius-to-Fahrenheit conversion formula `°F = (1.8 × °C) + 32`: multiplying `1.8 × 38.5 = 69.3` and adding `32` yields `101.3°F` (confirming low-grade postoperative fever).',
    [
      '`69.3` omits the `+ 32` freezing-point offset.',
      '`99.5°F` corresponds to `37.5°C`, a full degree Celsius lower.',
      'order of operations multiplies `1.8 × 38.5` BEFORE adding `32` (`(38.5 + 32) × 1.8 = 126.9` is wrong).',
    ],
    () => Math.abs(1.8 * 38.5 + 32 - 101.3) < 1e-9),

  mk('HESI1.2', 'foundational',
    'A triage thermometer reads `102.2°F`. Convert this temperature into degrees Celsius (`°C`).',
    '`39.0°C`',
    [
      '`40.1°C` misdividing seventy point two by `1.75`',
      '`24.8°C` dividing `102.2` by `1.8` before subtracting `32`',
      '`37.8°C` subtracting `34` instead of `32` in the numerator',
    ],
    'Apply the Fahrenheit-to-Celsius formula `°C = (°F - 32) ÷ 1.8`: subtract the freezing offset inside parentheses first (`102.2 - 32 = 70.2`), then divide by `1.8` to obtain `39.0°C`.',
    [
      '`40.1°C` equals `104.2°F`, two degrees Fahrenheit higher.',
      '`(102.2 ÷ 1.8) - 32 = 24.8°C` violates parentheses in `(°F - 32) ÷ 1.8`.',
      '`37.8°C` corresponds to `100.0°F`, not `102.2°F`.',
    ],
    () => Math.abs((102.2 - 32) / 1.8 - 39.0) < 1e-9),

  mk('HESI1.2', 'moderate',
    'Vaccine cold-chain storage requires maintaining a refrigerator at `4°C`. What Fahrenheit setting equals `4°C`?',
    '`39.2°F`',
    [
      '`36.0°F` adding four directly to thirty-two without `1.8` scaling',
      '`64.8°F` adding thirty-two to four before multiplying by `1.8`',
      '`24.8°F` subtracting `7.2` from thirty-two instead of adding',
    ],
    'Multiply `1.8 × 4°C = 7.2` and add `32` to obtain `39.2°F`, which sits squarely inside the standard `36°F–46°F` (`2°C–8°C`) cold-chain vaccine storage window.',
    [
      'each `1°C` increment equals `1.8°F` (`4 × 1.8 = 7.2°F`), not `1.0°F`.',
      '`(4 + 32) × 1.8 = 64.8°F` adds `32` prematurely.',
      '`+4°C` is above freezing (`32°F`), so `°F` must exceed `32°F`.',
    ],
    () => Math.abs(1.8 * 4 + 32 - 39.2) < 1e-9),

  mk('HESI1.2', 'moderate',
    'Hypothermia protocol alerts trigger when core temperature falls below `95.0°F`. What Celsius threshold equals `95.0°F`?',
    '`35.0°C`',
    [
      '`36.5°C` normal core baseline (`97.7°F`)',
      '`31.5°C` subtracting thirty-two after dividing by `1.8`',
      '`33.2°C` dividing `63` by `1.9` instead of `1.8`',
    ],
    'Subtract `32` from `95.0°F` first (`95.0 - 32 = 63`), then divide `63 ÷ 1.8 = 35.0°C`—the universal clinical core-temperature cutoff defining hypothermia.',
    [
      '`36.5°C` equals `97.7°F`, within normothermia.',
      '`(95 ÷ 1.8) - 32 = 20.8°C`, omitting parentheses.',
      'the exact Fahrenheit-to-Celsius scale factor is `9/5 = 1.8`, giving `63 ÷ 1.8 = 35.0°C`.',
    ],
    () => Math.abs((95.0 - 32) / 1.8 - 35.0) < 1e-9),

  mk('HESI1.2', 'challenging',
    'A lab cryofreezer stores plasma samples at `-20°C`. Express `-20°C` on the Fahrenheit scale.',
    '`-4°F`',
    [
      '`+4°F` dropping the negative sign when combining `-36 + 32`',
      '`-68°F` subtracting thirty-two from `-36` instead of adding',
      '`+12°F` adding `-20` directly to `+32` without `1.8` scaling',
    ],
    'Multiply negative Celsius by `1.8` first (`1.8 × -20 = -36`), then add `+32` (`-36 + 32 = -4°F`), keeping track of negative-number signs.',
    [
      '`-36 + 32` remains negative (`-4°F`), not `+4°F`.',
      'the formula always adds `+ 32` (`-36 + 32 = -4`, whereas `-36 - 32 = -68`).',
      'omitting the `1.8` slope factor miscalculates negative temperatures.',
    ],
    () => 1.8 * -20 + 32 === -4),

  mk('HESI1.2', 'foundational',
    'How much elapsed time passes between a morning blood draw at `0645` and a repeat troponin draw at `1315` the same day?',
    '`6 hours 30 minutes`',
    [
      '`7 hours 30 minutes` miscounting from `0645` to `1345`',
      '`6 hours 70 minutes` subtracting `1315 - 0645` in base-10',
      '`5 hours 30 minutes` dropping one hour across the noon mark',
    ],
    'Count forward cleanly: `0645 -> 1245` is `6 hours`, plus `30 minutes` from `1245 -> 1315` = `6 hours 30 minutes`.',
    [
      '`7 hours 30 minutes` from `0645` would land at `1415`.',
      'base-10 subtraction (`1315 - 645 = 670`) fails because an hour has `60` minutes, not `100`.',
      '`0645 + 5 hr 30 min` reaches only `1215`.',
    ],
    () => ((13 * 60 + 15) - (6 * 60 + 45)) === 6 * 60 + 30),

  // =========================================================================
  // HESI1.3 Household, Metric & Clinical Conversions (15)
  // =========================================================================
  mk('HESI1.3', 'foundational',
    'Convert `0.375 milligrams (mg)` of oral digoxin into `micrograms (mcg)`.',
    '`375 mcg`',
    [
      '`37.5 mcg` multiplying by `100` instead of `1,000`',
      '`0.000375 mcg` dividing by `1,000` in the wrong direction',
      '`3,750 mcg` shifting the decimal four places right',
    ],
    'Because `1 milligram (mg) = 1,000 micrograms (mcg)`, converting to the smaller unit multiplies by `1,000` (shifts the decimal `3` places right): `0.375 × 1,000 = 375 mcg`.',
    [
      '`37.5 mcg` shifts only two decimal places (`10x` underdose).',
      'moving from a larger unit (`mg`) to a smaller unit (`mcg`) multiplies rather than divides.',
      '`3,750 mcg` (`3.75 mg`) shifts four places (`10x` overdose).',
    ],
    () => 0.375 * 1000 === 375),

  mk('HESI1.3', 'foundational',
    'A physician orders `1,500 milliliters (mL)` of lactated Ringer\'s solution. How many `liters (L)` is this?',
    '`1.5 L`',
    [
      '`15 L` dividing by `100` instead of `1,000`',
      '`0.15 L` shifting the decimal four places left',
      '`1,500,000 L` multiplying by `1,000` instead of dividing',
    ],
    'Since `1 liter (L) = 1,000 milliliters (mL)`, converting to the larger unit divides by `1,000` (`1,500 ÷ 1,000 = 1.5 L`, omitting any unsafe trailing zero).',
    [
      '`15 L` (`15,000 mL`) is tenfold too large.',
      '`0.15 L` (`150 mL`) is tenfold too small.',
      'converting `mL -> L` moves to a larger unit, so you divide by `1,000`.',
    ],
    () => 1500 / 1000 === 1.5),

  mk('HESI1.3', 'foundational',
    'An adult preoperative patient weighs `187 pounds (lb)`. What is the patient\'s exact weight in `kilograms (kg)`?',
    '`85 kg`',
    [
      '`411.4 kg` multiplying `187 × 2.2` instead of dividing',
      '`93.5 kg` dividing by `2.0` instead of `2.2`',
      '`78.5 kg` misdividing `187` by `2.38`',
    ],
    'Use the standard anthropometric bridge `1 kg = 2.2 lb`: dividing `187 lb ÷ 2.2 lb/kg` yields `85 kg` (sanity-checking that kilograms are slightly less than half of pounds).',
    [
      'multiplying by `2.2` produces `411.4 kg` (`> 900 lb`!); kilograms are always numerically smaller than pounds.',
      'the exact clinical conversion factor is `2.2 lb/kg`, not `2.0`.',
      '`85 × 2.2 = 187.0` exact.',
    ],
    () => Math.abs(187 / 2.2 - 85) < 1e-9),

  mk('HESI1.3', 'moderate',
    'A newborn weighs `7 pounds 8 ounces` at delivery. What is the newborn\'s weight in `kilograms (kg)` rounded to the nearest hundredth?',
    '`3.41 kg`',
    [
      '`3.55 kg` treating `8 oz` as `0.8 lb` (`7.8 ÷ 2.2`)',
      '`16.50 kg` multiplying `7.5 lb` by `2.2`',
      '`3.18 kg` dropping the `8 oz` before dividing `7 ÷ 2.2`',
    ],
    'First convert ounces to pounds using `16 oz = 1 lb`: `8 ÷ 16 = 0.5 lb -> 7.5 lb`; then divide by `2.2`: `7.5 ÷ 2.2 = 3.409... -> 3.41 kg`.',
    [
      'there are `16` ounces in a pound (`8/16 = 0.5 lb`), NEVER `10` (`7.8 lb` is a classic HESI trap!).',
      'multiplying `7.5 × 2.2 = 16.5` inverts the `lb -> kg` conversion.',
      'ignoring `8 oz` understates infant weight by `0.5 lb` (`0.23 kg`).',
    ],
    () => Math.abs(Math.round(((7 + 8 / 16) / 2.2) * 100) / 100 - 3.41) < 1e-9),

  mk('HESI1.3', 'foundational',
    'A patient stands `5 feet 8 inches` tall. Using `1 inch = 2.54 cm`, what is the patient\'s height in `centimeters (cm)`?',
    '`172.72 cm`',
    [
      '`147.32 cm` converting `5.8` feet (`58 in`) instead of `68 in`',
      '`26.77 cm` dividing `68` inches by `2.54` instead of multiplying',
      '`167.64 cm` using `5 ft 6 in` (`66 in`) instead of `68 in`',
    ],
    'Convert feet and inches into total inches first (`5 ft × 12 in/ft + 8 in = 68 inches`), then multiply by the exact SI factor `2.54 cm/in` (`68 × 2.54 = 172.72 cm`).',
    [
      '`5 ft 8 in = 60 + 8 = 68 in`, not `58 in` (`1 ft = 12 in`, not `10 in`!).',
      'centimeters are smaller than inches, so `68 in` must multiply by `2.54`.',
      '`167.64 cm` corresponds to `66` inches (`5 ft 6 in`).',
    ],
    () => Math.abs((5 * 12 + 8) * 2.54 - 172.72) < 1e-9),

  mk('HESI1.3', 'foundational',
    'A surgical wound measures `45 millimeters (mm)` in length. Express this measurement in `centimeters (cm)`.',
    '`4.5 cm`',
    [
      '`0.45 cm` dividing by `100` instead of `10`',
      '`450 cm` multiplying by `10` instead of dividing',
      '`0.045 cm` converting into meters instead of centimeters',
    ],
    'Because `1 centimeter (cm)` contains `10 millimeters (mm)`, converting millimeters to centimeters divides by `10` (shifts the decimal one place left): `45 ÷ 10 = 4.5 cm`.',
    [
      '`100` separates centimeters from meters (`1 m = 100 cm`), whereas `1 cm = 10 mm`.',
      '`450 cm` (`4.5 meters`) multiplies in the wrong direction.',
      '`0.045` is the wound length in *meters* (`45 ÷ 1,000`), not centimeters.',
    ],
    () => 45 / 10 === 4.5),

  mk('HESI1.3', 'foundational',
    'A pediatric discharge sheet instructs a parent to give `3 teaspoons (tsp)` of oral diphenhydramine elixir. Using a metric oral syringe, how many `milliliters (mL)` should the parent measure?',
    '`15 mL`',
    [
      '`9 mL` using `3 mL` per teaspoon instead of `5 mL`',
      '`45 mL` multiplying by tablespoon volume (`15 mL`)',
      '`30 mL` equating three teaspoons to two tablespoons',
    ],
    'Using the standard oral-dosing bridge `1 teaspoon (tsp) = 5 mL`, multiplying `3 tsp × 5 mL/tsp` yields `15 mL` (equivalent to `1` metric tablespoon).',
    [
      '`1 tsp` equals `5 mL`, never `3 mL`.',
      '`3 × 15 mL = 45 mL` treats teaspoons as tablespoons (`3x` overdose!).',
      '`30 mL` (`1 fl oz`) equals `6` teaspoons (`2` tablespoons).',
    ],
    () => 3 * 5 === 15),

  mk('HESI1.3', 'moderate',
    'Calculate a patient\'s 8-hour oral intake in `milliliters (mL)`: `1/2 pint` of milk, `6 fl oz` of orange juice, `1 standard 8-oz cup` of broth, and `2 tablespoons` of liquid lactulose.',
    '`690 mL`',
    [
      '`670 mL` using `5 mL` (teaspoons) instead of `15 mL` for tablespoons',
      '`930 mL` counting a full `480 mL` pint instead of `1/2 pint`',
      '`570 mL` counting `1 cup` as `120 mL` instead of `240 mL`',
    ],
    'Convert each item to `mL`: `1/2 pint = 0.5 × 480 = 240 mL` + `6 fl oz = 6 × 30 = 180 mL` + `1 cup = 240 mL` + `2 tbsp = 2 × 15 = 30 mL` -> `240 + 180 + 240 + 30 = 690 mL`.',
    [
      '`2 tbsp` equals `2 × 15 = 30 mL` (`2 tsp` would be `10 mL`, giving `670 mL`).',
      '`1/2 pint` is `8 fl oz = 240 mL`, not `480 mL`.',
      'a standard `8-oz` clinical cup equals `240 mL`, not `120 mL`.',
    ],
    () => (0.5 * 480) + (6 * 30) + 240 + (2 * 15) === 690),

  mk('HESI1.3', 'moderate',
    'A 24-hour urine collection jug contains `2.4 liters (L)` of urine. Using `1 fl oz = 30 mL`, how many fluid ounces are in the jug?',
    '`80 fl oz`',
    [
      '`72 fl oz` multiplying `2.4` by `30` without converting liters',
      '`8 fl oz` dividing `240 mL` instead of `2,400 mL` by thirty',
      '`96 fl oz` assuming `2.4` liters equals three quarts (`2,880 mL`)',
    ],
    'Convert `2.4 L` to milliliters (`2.4 × 1,000 = 2,400 mL`), then divide by `30 mL/fl oz`: `2,400 ÷ 30 = 80 fl oz`.',
    [
      '`2.4 × 30 = 72` fails to convert liters to milliliters and multiplies instead of dividing.',
      '`2.4 L` equals `2,400 mL`, ten times larger than `240 mL`.',
      '`96 fl oz` equals `2,880 mL` (`2.88 L`).',
    ],
    () => (2.4 * 1000) / 30 === 80),

  mk('HESI1.3', 'foundational',
    'How many `pints` are contained in `3 gallons` of sterile dialysis concentrate?',
    '`24 pints`',
    [
      '`12 pints` multiplying three gallons by four quarts only',
      '`48 pints` multiplying pints by two into cups',
      '`16 pints` adding four quarts plus twelve instead of multiplying',
    ],
    'Recall `1 gallon = 4 quarts` and `1 quart = 2 pints` (`8 pints per gallon`): `3 gallons × 8 pints/gallon = 24 pints`.',
    [
      '`12` is the number of *quarts* in `3` gallons (`3 × 4`), not pints.',
      '`48` is the number of *cups* in `3` gallons (`24 pints × 2 cups/pint`).',
      '`1 gallon = 8 pints`, so `3 × 8 = 24 pints`.',
    ],
    () => 3 * 4 * 2 === 24),

  mk('HESI1.3', 'moderate',
    'A neonate\'s daily diaper weight increases from a dry diaper weight of `28 grams` to a wet diaper weight of `93 grams`. Given `1 g urine = 1 mL urine`, what urine output is charted?',
    '`65 mL`',
    [
      '`121 mL` adding dry and wet diaper weights together',
      '`93 mL` failing to subtract the `28 g` dry diaper tare weight',
      '`6.5 mL` dividing the gram difference by ten unnecessarily',
    ],
    'Subtract dry diaper tare mass: `93 g - 28 g = 65 g` of urine; because `1 g` of aqueous urine equals `1 mL`, chart `65 mL`.',
    [
      'adding `93 + 28` counts the dry diaper twice.',
      'charting `93 mL` overestimates urine output by the `28 g` dry diaper mass.',
      'the ratio is `1 g = 1 mL` (`1 : 1`), not `10 g = 1 mL`.',
    ],
    () => 93 - 28 === 65),

  mk('HESI1.3', 'moderate',
    'Convert `0.08 kilograms (kg)` into `milligrams (mg)`.',
    '`80,000 mg`',
    [
      '`80 mg` multiplying by `1,000` only once (`grams` instead of `mg`)',
      '`8,000 mg` shifting the decimal five places instead of six',
      '`800,000 mg` shifting the decimal seven places right',
    ],
    '`1 kg = 1,000 g` and `1 g = 1,000 mg` (`1 kg = 1,000,000 mg`): `0.08 × 1,000,000 = 80,000 mg` (`80 g × 1,000 mg/g`).',
    [
      '`0.08 × 1,000 = 80` converts `kg -> g`, stopping one `1,000x` step short of `mg`.',
      '`8,000 mg` equals `8 g` (`0.008 kg`), tenfold too small.',
      '`800,000 mg` equals `800 g` (`0.8 kg`), tenfold too large.',
    ],
    () => 0.08 * 1000 * 1000 === 80000),

  mk('HESI1.3', 'challenging',
    'A physical therapist lays out a `50-yard` gait-training corridor. How many `feet` and how many `inches` long is that corridor?',
    '`150 feet` (`1,800 inches`)',
    [
      '`150 feet` (`1,500 inches` using `10` inches per foot)',
      '`100 feet` (`1,200 inches` using `2` feet per yard)',
      '`600 feet` (`1,800 inches` swapping feet and yard factors)',
    ],
    'Since `1 yard = 3 feet`, `50 yd × 3 ft/yd = 150 feet`; since `1 foot = 12 inches`, `150 ft × 12 in/ft = 1,800 inches`.',
    [
      'multiplying `150 × 10 = 1,500` forgets that `1 foot = 12 inches`.',
      '`1 yard = 3 feet`, not `2 feet`.',
      '`50 × 12 = 600` uses the inch factor for feet.',
    ],
    () => 50 * 3 === 150 && 150 * 12 === 1800),

  mk('HESI1.3', 'moderate',
    'During a 12-hour shift, a surgical patient receives `750 mL` IV saline, drinks `2 cups` (`8 oz` each) of water, and voids `550 mL` of urine plus `120 mL` of surgical Jackson-Pratt drainage. What is the net fluid balance (`Intake - Output`)?',
    '`+560 mL`',
    [
      '`+680 mL` omitting the `120 mL` surgical drain output',
      '`+320 mL` counting `2 cups` as `240 mL` total instead of `480 mL`',
      '`+1,900 mL` adding intake and output instead of subtracting',
    ],
    'Total Intake `= 750 mL (IV) + 480 mL (2 × 240 mL cups) = 1,230 mL`; Total Output `= 550 mL (urine) + 120 mL (JP drain) = 670 mL`; Net Balance `= 1,230 - 670 = +560 mL`.',
    [
      'wound and surgical drain output (`120 mL`) must always be included in Total Output.',
      'each `8-oz` cup is `240 mL`, so `2 cups = 480 mL`.',
      'net fluid balance subtracts Total Output from Total Intake (`I - O`).',
    ],
    () => (750 + 2 * 240) - (550 + 120) === 560),

  mk('HESI1.3', 'foundational',
    'How many `milliliters (mL)` are equivalent to `25 cubic centimeters (cc)` in a sterile syringe?',
    '`25 mL`',
    [
      '`2.5 mL` dividing cubic centimeters by ten',
      '`250 mL` multiplying cubic centimeters by ten',
      '`0.025 mL` dividing cubic centimeters by one thousand',
    ],
    'By SI definition, `1 cubic centimeter (1 cm^3 or cc)` equals **exactly `1 milliliter (1 mL)`** (`1 : 1`), so `25 cc = 25 mL` (`note: modern clinical safety prefers writing mL rather than cc`).',
    [
      '`cc` and `mL` are `1 : 1` identical in volume, not `10 : 1`.',
      '`250 mL` inflates the volume tenfold.',
      '`0.025` is the volume in *liters* (`25 ÷ 1,000`), not milliliters.',
    ],
    () => 25 * 1 === 25),

  // =========================================================================
  // HESI1.4 Ratios, Proportions, Dosage Foundations & Linear Algebra (15)
  // =========================================================================
  mk('HESI1.4', 'foundational',
    'Solve the proportion for `x`: `15 : 24 = x : 40`',
    '`x = 25`',
    [
      '`x = 31` adding sixteen to fifteen instead of scaling proportionally',
      '`x = 24` setting `x` equal to the first denominator',
      '`x = 64` inverting the ratio `24 / 15 × 40`',
    ],
    'Cross-multiply `24x = 15 × 40 = 600`, then divide both sides by `24`: `x = 600 ÷ 24 = 25` (check: `15/24 = 5/8` and `25/40 = 5/8`).',
    [
      'proportions preserve multiplicative ratios (`5/8`), not additive differences (`+16`).',
      '`24/40 = 3/5 = 0.60`, which does not equal `15/24 = 0.625`.',
      '`(24 ÷ 15) × 40 = 64` flips the ratio upside down.',
    ],
    () => (15 * 40) / 24 === 25),

  mk('HESI1.4', 'foundational',
    'Order: **Cephalexin `0.5 g` PO q6h**. Supply on hand: **Cephalexin `250 mg` capsules**. How many capsules should the nurse administer **per single dose**?',
    '`2` capsules',
    [
      '`8` capsules calculating the entire 24-hour total instead of one dose',
      '`0.5` capsule dividing `250` into `0.5` without unit conversion',
      '`4` capsules converting `0.5 g` to `1,000 mg` erroneously',
    ],
    'First align units: `0.5 g × 1,000 mg/g = 500 mg` per dose; then apply `D / H × V = (500 mg ÷ 250 mg) × 1 capsule = 2 capsules` per single dose.',
    [
      '`8` capsules is the total across all four `q6h` doses in 24 hours, whereas the stem asks **per single dose**!',
      'failing to convert `0.5 g -> 500 mg` causes a huge unit error.',
      '`0.5 g` equals `500 mg`, not `1,000 mg`.',
    ],
    () => (0.5 * 1000) / 250 === 2),

  mk('HESI1.4', 'moderate',
    'Order: **Azithromycin `300 mg` PO once**. Supply: reconstituted oral suspension labeled **`200 mg / 5 mL`**. How many `milliliters (mL)` should be administered?',
    '`7.5 mL`',
    [
      '`1.5 mL` forgetting to multiply by the `5 mL` vehicle',
      '`3.3 mL` inverting `Have / Desired × 5 mL`',
      '`15 mL` multiplying `300 / 200` by `10 mL` instead of `5 mL`',
    ],
    'With Desired (`300 mg`) and Have (`200 mg`) already in matching milligram units, apply `(Desired ÷ Have) × Vehicle = (300 ÷ 200) × 5 mL = 1.5 × 5 mL = 7.5 mL`.',
    [
      '`300 ÷ 200 = 1.5` is the unitless ratio before multiplying by `5 mL`.',
      '`(200 ÷ 300) × 5 = 3.33 mL` inverts Desired and Have.',
      'the labeled concentration is per `5 mL`, not per `10 mL`.',
    ],
    () => Math.abs((300 / 200) * 5 - 7.5) < 1e-9),

  mk('HESI1.4', 'moderate',
    'Order: **Levothyroxine `0.15 mg` PO daily**. Available scored tablets are labeled **`75 mcg` per tablet**. How many tablets are given?',
    '`2` tablets',
    [
      '`0.5` tablet reversing `75` and `150` in the ratio',
      '`20` tablets shifting four decimal places instead of three',
      '`1.5` tablets treating `75 mcg` as `100 mcg`',
    ],
    'Align mass units before dividing: convert `0.15 mg × 1,000 mcg/mg = 150 mcg`, then compute `(150 mcg ÷ 75 mcg) × 1 tablet = 2` tablets.',
    [
      '`75 ÷ 150 = 0.5` divides Have by Desired.',
      '`0.15 mg = 150 mcg` (`× 1,000`), not `1,500 mcg`.',
      '`1.5 × 75 mcg = 112.5 mcg`, underdosing the patient.',
    ],
    () => (0.15 * 1000) / 75 === 2),

  mk('HESI1.4', 'moderate',
    'Order: **Ondansetron `6 mg` IV push**. Vial concentration: **`4 mg / 2 mL`**. What volume in `mL` should the nurse draw up?',
    '`3 mL`',
    [
      '`1.5 mL` forgetting the `2 mL` vehicle volume (`4 mg / 1 mL`)',
      '`1.3 mL` inverting `(4 ÷ 6) × 2 mL`',
      '`12 mL` multiplying `6 × 2` without dividing by `4 mg`',
    ],
    'Apply `(Desired ÷ Have) × Vehicle = (6 mg ÷ 4 mg) × 2 mL = 1.5 × 2 mL = 3 mL` (since `4 mg / 2 mL = 2 mg/mL`, `6 ÷ 2 = 3 mL`).',
    [
      '`1.5 mL` delivers only `3 mg` because the concentration is `2 mg/mL` (`4 mg per 2 mL`).',
      'inverting `D` and `H` underdoses the antiemetic.',
      '`12 mL` contains `24 mg` (`4x` overdose!).',
    ],
    () => (6 / 4) * 2 === 3),

  mk('HESI1.4', 'challenging',
    'A child weighing `33 pounds (lb)` is prescribed ibuprofen **`10 mg/kg/dose`** PO every 6 hours PRN fever. Oral suspension on hand reads **`100 mg / 5 mL`**. How many `mL` equal **one single dose**?',
    '`7.5 mL`',
    [
      '`16.5 mL` multiplying `33 lb` by `2.2` or skipping conversion',
      '`30 mL` calculating four doses (`24-hr max`) in one syringe',
      '`1.5 mL` omitting the `5 mL` suspension vehicle multiplier',
    ],
    'Step 1: `33 lb ÷ 2.2 lb/kg = 15 kg`. Step 2: `15 kg × 10 mg/kg/dose = 150 mg/dose`. Step 3: `(150 mg ÷ 100 mg) × 5 mL = 7.5 mL` per single dose.',
    [
      'using `33` directly as kg (`330 mg -> 16.5 mL`) overdoses the child by `2.2x`!',
      'the prescription specifies `10 mg/kg/dose`, and `30 mL` (`600 mg`) would combine four doses at once.',
      '`150 ÷ 100 = 1.5` must be multiplied by `5 mL` to get `7.5 mL`.',
    ],
    () => Math.abs(((33 / 2.2) * 10 / 100) * 5 - 7.5) < 1e-9),

  mk('HESI1.4', 'challenging',
    'A pediatric patient weighing `55 lb` has an order for **`30 mg/kg/day`** divided equally **`q8h`** (`every 8 hours`). How many `milligrams (mg)` should the child receive at **each individual dose**?',
    '`250 mg/dose`',
    [
      '`750 mg/dose` giving the entire 24-hour total at one administration',
      '`93.75 mg/dose` dividing by `8` doses instead of `3` daily doses',
      '`550 mg/dose` multiplying `55 × 30 ÷ 3` without converting `lb -> kg`',
    ],
    'Step 1: `55 lb ÷ 2.2 = 25 kg`. Step 2: `25 kg × 30 mg/kg/day = 750 mg/day` total. Step 3: `q8h` means `24 ÷ 8 = 3` doses/day -> `750 mg ÷ 3 = 250 mg/dose`.',
    [
      '`750 mg` is the *24-hour daily total* (`mg/kg/day`), which must be divided across `3` doses (`q8h`).',
      '`q8h` means *every 8 hours* (`24 ÷ 8 = 3` doses/day), NOT `8` doses/day!',
      'skipping `lb ÷ 2.2` causes a `2.2x` pediatric overdose.',
    ],
    () => Math.abs(((55 / 2.2) * 30) / (24 / 8) - 250) < 1e-9),

  mk('HESI1.4', 'foundational',
    'Order: Infuse `1,200 mL` of `0.9% NaCl` IV continuously over `8 hours` on an electronic volumetric pump. What rate in `mL/hr` should be set?',
    '`150 mL/hr`',
    [
      '`2.5 mL/hr` dividing `1,200 mL` by `480 minutes`',
      '`120 mL/hr` dividing by `10 hours` instead of `8 hours`',
      '`9,600 mL/hr` multiplying `1,200 × 8` instead of dividing',
    ],
    'Electronic volumetric IV pumps infuse in milliliters per hour: divide total ordered volume by total infusion hours (`1,200 mL ÷ 8 hr = 150 mL/hr`).',
    [
      'dividing by `480` gives `mL/min` (`2.5`), whereas infusion pumps run in `mL/hr`.',
      '`120 mL/hr × 8 hr` delivers only `960 mL`.',
      '`9,600 mL/hr` multiplies volume by time.',
    ],
    () => 1200 / 8 === 150),

  mk('HESI1.4', 'moderate',
    'An IV piggyback containing `50 mL` of gentamicin is ordered to infuse over `20 minutes` on an electronic IV pump. What pump rate in `mL/hr` delivers the dose accurately?',
    '`150 mL/hr`',
    [
      '`2.5 mL/hr` dividing `50 mL` by `20` without converting minutes to hours',
      '`50 mL/hr` setting the raw bag volume as the hourly rate',
      '`100 mL/hr` treating `20 minutes` as `0.5 hours` (`30 minutes`)',
    ],
    'Convert `20 minutes` into hours first (`20 ÷ 60 = 1/3 hr`), then divide piggyback volume by hours (`50 mL ÷ 1/3 hr = 50 × 3 = 150 mL/hr`).',
    [
      '`50 ÷ 20 = 2.5` is `mL/min`, which on an `mL/hr` pump would take `20 hours` instead of `20 minutes`!',
      '`50 mL/hr` would require a full `60` minutes.',
      '`100 mL/hr` infuses `50 mL` in `30` minutes rather than `20` minutes.',
    ],
    () => Math.abs(50 / (20 / 60) - 150) < 1e-9),

  mk('HESI1.4', 'moderate',
    'Order: Infuse `1,000 mL` of D5W over `8 hours` by gravity using macrodrip tubing calibrated at **`15 gtt/mL`**. Calculate the flow rate rounded to the nearest whole **`gtt/min`**.',
    '`31 gtt/min`',
    [
      '`125 gtt/min` reporting `mL/hr` without drop factor or `÷ 60`',
      '`1,875 gtt/min` dividing by `8 hours` instead of `480 minutes`',
      '`21 gtt/min` using a `10 gtt/mL` drop factor by mistake',
    ],
    '`gtt/min = (1,000 mL × 15 gtt/mL) ÷ (8 × 60 min) = 15,000 ÷ 480 = 31.25 -> 31 gtt/min` rounded to the nearest whole drop.',
    [
      '`125` is `mL/hr` (`1,000 ÷ 8`); with `15 gtt/mL` (`quarter of 60`), `gtt/min = 125 ÷ 4 = 31`.',
      '`15,000 ÷ 8 = 1,875` forgets to convert `8 hours` into `480 minutes`.',
      '`21 gtt/min` corresponds to `10 gtt/mL` tubing (`10,000 ÷ 480 = 20.8`).',
    ],
    () => Math.round((1000 * 15) / (8 * 60)) === 31),

  mk('HESI1.4', 'foundational',
    'Two phlebotomy supply carts hold equal total lancets: Cart A holds `7` sleeves minus `18` loose lancets, while Cart B holds `3` sleeves plus `26` loose lancets (`7n - 18 = 3n + 26`). How many lancets (`n`) are packed per sleeve?',
    '`11` lancets per sleeve',
    [
      '`2` lancets per sleeve subtracting eighteen from twenty-six',
      '`4.4` lancets per sleeve adding `7n + 3n = 10n` across equals',
      '`9` lancets per sleeve misdividing forty-four by four',
    ],
    'Isolate `n`: subtract `3n` from both sides (`4n - 18 = 26`), add `18` to both sides (`4n = 44`), and divide by `4 -> n = 11` lancets per sleeve (check: `7(11) - 18 = 59` and `3(11) + 26 = 59`).',
    [
      'moving `-18` across `=` adds `+18` (`26 + 18 = 44`), rather than subtracting `26 - 18 = 8`.',
      'subtracting `3n` from `7n` leaves `4n`, not `10n`.',
      '`44 ÷ 4` equals `11` exact lancets per sleeve, whereas `9 × 4 = 36`.',
    ],
    () => { const n = 11; return 7 * n - 18 === 3 * n + 26; }),

  mk('HESI1.4', 'moderate',
    'Solve for `y`: `3(2y - 4) + 8 = 26`',
    '`y = 5`',
    [
      '`y = 3.67` failing to distribute `3` onto `-4` (`6y - 4 + 8 = 26`)',
      '`y = 7.67` subtracting `12` and `8` in the wrong direction',
      '`y = 4` misdividing `30 ÷ 6`',
    ],
    'Distribute `3` across `(2y - 4)` first (`6y - 12 + 8 = 26 -> 6y - 4 = 26`), add `4` to both sides (`6y = 30`), and divide by `6` to verify `y = 5`.',
    [
      '`3(2y - 4)` distributes to `6y - 12`, not `6y - 4`.',
      'combining `-12 + 8` gives `-4`, so `6y = 26 + 4 = 30` (not `46`).',
      '`30 ÷ 6 = 5`, whereas `6(4) - 4 = 20 != 26`.',
    ],
    () => { const y = 5; return 3 * (2 * y - 4) + 8 === 26; }),

  mk('HESI1.4', 'moderate',
    'A hospital staffs a step-down unit at a strict nurse-to-patient ratio of `1 : 4`. If census rises to `34` patients, what is the **minimum whole number** of nurses required so the `1 : 4` ratio is never exceeded?',
    '`9` nurses',
    [
      '`8` nurses rounding `8.5` down and violating the `1 : 4` cap',
      '`8.5` nurses scheduling a fractional half-person',
      '`10` nurses using a `1 : 3` ICU staffing ratio',
    ],
    '`34 ÷ 4 = 8.5`; because `8` nurses can legally cover at most `8 × 4 = 32` patients (`leaving 2 patients uncovered!`), staffing ceilings ALWAYS **round UP (`ceiling`)** to `9` whole nurses.',
    [
      '`8` nurses for `34` patients yields `1 : 4.25`, breaching the `1 : 4` safety cap.',
      'live clinical shift assignments require whole nurses (`ceil(8.5) = 9`).',
      '`9` nurses already cover up to `36 >= 34` patients within `1 : 4`.',
    ],
    () => Math.ceil(34 / 4) === 9 && 8 * 4 < 34),

  mk('HESI1.4', 'challenging',
    'A respiratory therapist mixes `200 mL` of `5%` saline with `300 mL` of `0.9%` saline. What is the final `NaCl` concentration (`% w/v`) of the `500 mL` mixture?',
    '`2.54%`',
    [
      '`2.95%` taking the unweighted average `(5 + 0.9) ÷ 2`',
      '`12.7%` forgetting to divide total solute grams by `500 mL`',
      '`1.84%` swapping the `200 mL` and `300 mL` volumes',
    ],
    'Compute total grams of NaCl: `(200 mL × 0.05 g/mL) + (300 mL × 0.009 g/mL) = 10.0 g + 2.7 g = 12.7 g` in `500 mL` -> `(12.7 g ÷ 500 mL) × 100% = 2.54%`.',
    [
      '`2.95%` ignores that there is more `0.9%` saline (`300 mL`) than `5%` saline (`200 mL`).',
      '`12.7` is the total grams in `500 mL`; `% w/v` is grams per `100 mL` (`12.7 ÷ 5 = 2.54%`).',
      'swapping volumes (`300 × 5% + 200 × 0.9%`) would yield `3.36%`, not `1.84%`.',
    ],
    () => Math.abs(((200 * 5 + 300 * 0.9) / 500) - 2.54) < 1e-9),

  mk('HESI1.4', 'moderate',
    'Heparin infuses from a `25,000 units / 250 mL` IV bag (`100 units/mL`). If the provider orders **`1,400 units/hour`**, what pump rate in `mL/hr` should the nurse verify?',
    '`14 mL/hr`',
    [
      '`140 mL/hr` misreading bag concentration as `10 units/mL`',
      '`1.4 mL/hr` misreading bag concentration as `1,000 units/mL`',
      '`17.9 mL/hr` dividing `25,000` by `1,400` instead of `1,400 ÷ 100`',
    ],
    'Bag concentration `= 25,000 units ÷ 250 mL = 100 units/mL`; desired hourly volume `= 1,400 units/hr ÷ 100 units/mL = 14 mL/hr`.',
    [
      '`140 mL/hr` delivers `14,000 units/hr` (`10x` high-alert anticoagulant overdose!).',
      '`1.4 mL/hr` delivers only `140 units/hr` (`10x` underdose).',
      '`25,000 ÷ 1,400 = 17.86 hours` calculates how many *hours the bag lasts*, not `mL/hr`!',
    ],
    () => 1400 / (25000 / 250) === 14),
];

module.exports = { HESI_ITEMS_D1 };
