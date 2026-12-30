'use strict';
// Parametric Studio adapter promoting all 32 worksheet skills into full
// Math Intervention Studio lessons (Readiness Probes, Series A/B Checks,
// Paired Practice, Small-Group Exit Cards, Mixed Review, Story Lab, and
// MathEvidence mastery tracking) while preserving all 18 core lesson invariants.
const {createHash}=require('node:crypto');
const math=require('./worksheet_math.js');
const view=require('./worksheet_view.js');

const NON_WHOLE_CHECK=new Set(['compareHalf','mixedImproper','fractionOps','decimalAdd','decimalSubtract']);
const STUDIO_CHECK_SKILLS=new Set([...NON_WHOLE_CHECK,'makeWhole','equivalent','equivalentScale']);

const META={
 makeWhole:{
  strand:'Fractions',prior:'fraction',
  goal:'Find the missing unit fractions needed to complete one whole strip.',
  probes:[
   ['How many fourths make one whole?', '4 fourths', 'quarters', 'Show a strip split into 4 equal parts. Count all 4 parts to make 1 whole.'],
   ['If 2 of 4 equal parts are shaded, how many parts are unshaded?', '2 parts', 'parts', 'Point to the unshaded parts on the strip and count each once.']
  ],
  paths:[
   ['Parts left to finish 1 whole','the shaded numerator','How many equal parts are still unshaded on the strip?','I check the denominator to know how many parts make 1 whole. Then I count the open parts to finish the whole.','The denominator stayed the same. Shading one more part leaves one fewer part to finish the whole.'],
   ['Read the denominator first','the denominator itself','Which number tells how many equal parts make one whole?','I name the total equal parts in one whole first, then subtract the shaded parts to find the missing numerator.','Changing the denominator changes how many equal parts make one whole.']
  ],
  mixAsk:'How does the denominator tell you when you have reached one whole?'
 },
 equivalent:{
  strand:'Fractions',prior:'makeWhole',
  goal:'Split each part of a fraction strip in two to build an equivalent fraction.',
  probes:[
   ['What is 3 × 2?', '6', 'groups', 'Double the number by making two equal rows of 3.'],
   ['If 1/2 of a strip is shaded, how many fourths match the same length?', '2 fourths', 'makeWhole', 'Split each half in two so the shaded length does not change.']
  ],
  paths:[
   ['Double both parts','keeping the old numerator','When every part splits into 2, what happens to the shaded parts?','I split each equal part in two. Both the total parts and the shaded parts double while the length stays equal.','Splitting each part in two keeps the same shaded length while doubling the count of parts.'],
   ['Match the shaded length','adding instead of doubling','Did the shaded length grow, or did the pieces get smaller?','I align both strips at zero. Equivalent fractions end at the same mark even with smaller equal parts.','The two fractions cover the exact same length on equal-sized strips.']
  ],
  mixAsk:'Why does multiplying both numerator and denominator by 2 keep the fraction equal?'
 },
 compareHalf:{
  strand:'Fractions',prior:'equivalent',
  goal:'Compare a fraction to 1/2 by checking half of the denominator.',
  probes:[
   ['What is half of 8?', '4', 'half', 'Split 8 into 2 equal groups and count one group.'],
   ['Is 3 less than, equal to, or greater than 4?', 'Less than (<)', 'line', 'Compare the two counts on a number line.']
  ],
  paths:[
   ['Compare to the halfway mark','comparing denominators only','How many parts make exactly half of this whole strip?','I find half of the denominator first. Then I compare the numerator to that halfway mark.','Both fractions have the same denominator, so crossing the halfway mark changes the sign.'],
   ['Equal to one half','thinking larger denominator means larger fraction','When is a fraction equal to 1/2?','A fraction equals 1/2 whenever the numerator is exactly half of the denominator.','Different denominators can still land right on the 1/2 benchmark.']
  ],
  mixAsk:'How can you tell whether a fraction is less than, equal to, or greater than 1/2?'
 },
 equivalentScale:{
  strand:'Fractions',prior:'equivalent',
  goal:'Scale or simplify equivalent fractions using ×3, ×4, or common factors.',
  probes:[
   ['What is 3 × 4?', '12', 'groups', 'Count 3 equal rows of 4.'],
   ['What number multiplies 2 to give 8?', '4', 'factor', 'Find the missing factor in 2 × □ = 8.']
  ],
  paths:[
   ['Find the scale factor','adding the difference instead of multiplying','What factor multiplied or divided the denominator?','I find the factor connecting the two denominators and apply the same factor to the numerator.','Using the same multiplier on top and bottom keeps the shaded length unchanged.'],
   ['Simplify to lowest terms','dividing only one part','What common factor divides both numerator and denominator?','I divide both top and bottom by the same factor so the fraction uses fewer, larger equal parts.','Simplifying groups small pieces back into larger equal parts without changing the amount.']
  ],
  mixAsk:'How do you check that your scaled or simplified fraction equals the original?'
 },
 mixedImproper:{
  strand:'Fractions',prior:'makeWhole',
  goal:'Convert between improper fractions and mixed numbers by grouping full wholes.',
  probes:[
   ['How many thirds make 1 whole?', '3 thirds', 'makeWhole', 'Count all 3 equal parts in one whole strip.'],
   ['How many groups of 4 fit into 9, and how many are left over?', '2 groups, 1 left', 'share', 'Make full groups of 4 from 9 and count what stays outside.']
  ],
  paths:[
   ['Group full wholes','leaving numerator larger than denominator','How many full wholes can you build from these unit parts?','I group denominator-sized sets into whole numbers and write the leftover parts over the same denominator.','Adding one more full set of parts increases the whole number by 1.'],
   ['Break wholes into parts','forgetting to add the fraction part','How many unit parts are in the whole number before adding leftovers?','I multiply the whole number by the denominator, then add the extra numerator parts.','Each whole contributes a full denominator of equal parts.']
  ],
  mixAsk:'How does the denominator stay the same when you switch between mixed and improper forms?'
 },
 fractionOps:{
  strand:'Fractions',prior:'equivalentScale',
  goal:'Multiply fractions part-of-a-part and divide fractions by counting unit-sized shares.',
  probes:[
   ['What is 2 × 3 and 3 × 4?', '6 and 12', 'groups', 'Multiply each pair of factors carefully.'],
   ['How many halves fit in 2 wholes?', '4 halves', 'half', 'Split each whole into 2 halves and count all halves.']
  ],
  paths:[
   ['Part of a part (×)','adding numerators and denominators','What part of the shaded fraction are you taking?','To multiply fractions, I multiply numerators together and denominators together, then simplify.','Multiplying by a fraction less than 1 makes a smaller part of the original fraction.'],
   ['How many shares fit? (÷)','multiplying straight across without inverting','How many copies of the divisor fit inside the dividend?','To divide by a fraction, I find how many of that fraction size fit in each whole, which matches multiplying by its reciprocal.','Dividing by a smaller unit fraction fits more shares into the same whole.']
  ],
  mixAsk:'How can you tell whether your fraction product or quotient is reasonable?'
 },
 doubles:{
  strand:'Addition',prior:'ten',
  goal:'Add two equal numbers rapidly by matching two equal rows of counters.',
  probes:[
   ['Build two rows of 4 counters. How many in all?', '8', 'ten', 'Match each counter in the top row with a partner below and count by twos.'],
   ['What is 5 + 5?', '10', 'ten', 'Fill both rows of five in a ten-frame.']
  ],
  paths:[
   ['Match equal rows','counting only one row','How many counters are in both matched rows together?','I build two identical rows and count by twos or double the row size.','Adding 1 to each row adds 2 to the total double.'],
   ['Doubles beyond ten','stopping at ten','How do two rows past five build a ten plus extras?','I match the first five in each row to make 10, then double the remaining counters.','Each extra pair past 5 + 5 adds 2 more past 10.']
  ],
  mixAsk:'Why does increasing both addends by 1 increase the double by 2?'
 },
 nearDoubles:{
  strand:'Addition',prior:'doubles',
  goal:'Solve near-double sums by doubling the smaller number and adding 1.',
  probes:[
   ['What is 6 + 6?', '12', 'doubles', 'Match two equal rows of 6 counters.'],
   ['What number is 1 more than 12?', '13', 'line', 'Move one step right from 12.']
  ],
  paths:[
   ['Double and add one','forgetting the extra 1','What double is hiding inside this near-double?','I cover the 1 extra counter, double the equal rows, and uncover the extra 1 at the end.','Adding 1 to just one row changes the double by 1.'],
   ['Smaller double + 1 or larger − 1','doubling the larger and adding 1','Did you double the smaller number or the larger number?','I check which row has the extra counter so I know whether to add 1 or subtract 1.','Switching which number is larger keeps the same sum.']
  ],
  mixAsk:'How did a known double help you find this sum without counting by ones?'
 },
 regroupAdd:{
  strand:'Addition',prior:'trade',
  goal:'Add two-digit numbers with regrouping by trading 10 ones for 1 ten.',
  probes:[
   ['What is 27 + 6?', '33', 'trade', 'Combine the ones first, trade 10 ones for 1 ten, and add to the tens.'],
   ['How many tens and ones are in 45?', '4 tens, 5 ones', 'columns', 'Separate the tens digit from the ones digit.']
  ],
  paths:[
   ['Keep the new ten','forgetting to add the carried ten','When the ones make 10 or more, where does the new ten go?','I add the ones first, trade 10 ones for 1 ten in the tens column, then add all the tens.','Crossing ten in the ones column increases the tens total by 1.'],
   ['Combine both tens places','adding only one tens digit','Did you add both tens digits plus the regrouped ten?','I line up tens with tens and ones with ones, then check both columns carefully.','Increasing a tens digit by 1 adds 10 to the final sum.']
  ],
  mixAsk:'How do you know when you need to regroup ten ones into a new ten?'
 },
 columnSubtract:{
  strand:'Subtraction',prior:'columns',
  goal:'Subtract two-digit numbers without regrouping by subtracting ones from ones and tens from tens.',
  probes:[
   ['What is 7 − 4?', '3', 'parts', 'Start at 7 and remove 4 ones.'],
   ['How many tens and ones are in 58?', '5 tens, 8 ones', 'columns', 'Name the tens digit and the ones digit separately.']
  ],
  paths:[
   ['Subtract by place','subtracting tens only or ones only','Do you have enough ones to subtract without trading?','I check the ones first. Since there are enough ones, I subtract ones from ones and tens from tens.','When the top ones digit is at least as large as the bottom, no trade is needed.'],
   ['Check by adding back','adding instead of subtracting','Does adding your answer to the subtracted number give the start?','I add my difference back to the amount taken away to verify the starting number.','Subtracting 10 more lowers only the tens digit by 1.']
  ],
  mixAsk:'How can you check a two-digit subtraction problem using addition?'
 },
 regroupSubtract:{
  strand:'Subtraction',prior:'unbundle',
  goal:'Subtract two-digit numbers by opening 1 ten into 10 ones before subtracting.',
  probes:[
   ['What is 32 − 7?', '25', 'unbundle', 'Open 1 ten so 32 becomes 2 tens and 12 ones, then subtract 7 ones.'],
   ['What is 5 tens minus 2 tens?', '3 tens (30)', 'columnSubtract', 'Subtract the remaining tens after trading.']
  ],
  paths:[
   ['Update the tens after trading','forgetting to reduce the tens digit by 1','After opening 1 ten, how many tens remain before subtracting?','I open 1 ten into 10 ones, reduce the tens column by 1, then subtract ones and tens.','When the top ones are smaller than the bottom ones, opening 1 ten gives 10 more ones.'],
   ['Never subtract bottom minus top','subtracting smaller digit from larger digit','Which number are you subtracting from?','I always subtract the bottom amount from the top amount, trading a ten when needed.','Trading keeps the starting value unchanged while making enough ones to subtract.']
  ],
  mixAsk:'Why does opening 1 ten into 10 ones keep the starting number equal?'
 },
 startMinus:{
  strand:'Word problems',prior:'story',
  goal:'Find an unknown starting amount in subtraction by recombining the two parts.',
  probes:[
   ['If 5 are left after taking 3 away, was the start bigger or smaller than 5?', 'Bigger (8)', 'story', 'Put the taken part and the leftover part back together.'],
   ['What is 8 + 7?', '15', 'bridge', 'Make ten first, then count on the rest.']
  ],
  paths:[
   ['Recombine both parts','subtracting the two given numbers','Before anything was taken away, where were both parts?','The starting amount is the whole. I add the amount taken and the amount left to rebuild the start.','When the start is missing in subtraction, adding the two parts finds the whole.'],
   ['Check in the equation','keeping only one part','Put your number in the box: does start minus taken equal what is left?','I substitute my answer into the start box and subtract to confirm both sides match.','Increasing what is left increases the starting whole by the same amount.']
  ],
  mixAsk:'Why do we add to find a missing starting amount in a subtraction equation?'
 },
 missingTake:{
  strand:'Word problems',prior:'back',
  goal:'Find the unknown amount taken away by finding the difference between start and end.',
  probes:[
   ['Start with 14 and end with 9. How many were removed?', '5', 'back', 'Take away 4 to reach 10, then 1 more to reach 9.'],
   ['Which number is the whole in 12 − □ = 5?', '12', 'box', 'The starting number before subtraction is the whole.']
  ],
  paths:[
   ['Whole minus what stays','adding start and end','You know the start and what stayed. How do you find what left?','I subtract the remaining part from the starting whole to find the amount taken away.','Keeping the start fixed while leaving more behind means fewer were taken away.'],
   ['Verify by subtracting','using the end as the answer','Check: start minus your answer should equal what is left.','I put my answer in the box and check that the subtraction matches the ending amount.','A larger starting whole with the same ending amount means more was taken away.']
  ],
  mixAsk:'How is finding a missing amount taken different from finding a missing start?'
 },
 wideAdd:{
  strand:'Place value',prior:'columns',
  goal:'Add 3- and 4-digit numbers without regrouping by aligning thousands, hundreds, tens, and ones.',
  probes:[
   ['How many hundreds, tens, and ones are in 342?', '3 hundreds, 4 tens, 2 ones', 'columns', 'Read each digit with its place-value name.'],
   ['What is 400 + 300?', '700', 'columns', 'Add 4 hundreds and 3 hundreds to make 7 hundreds.']
  ],
  paths:[
   ['Align every place value','misaligning hundreds and tens','Which digits belong in the same place-value column?','I line up ones, tens, hundreds, and thousands, then add each column from right to left.','Adding in the hundreds column changes only the hundreds digit when no trade occurs.'],
   ['Hold zeros in place','dropping a zero place holder','What does a zero in the tens or ones column tell you?','I keep zero in any empty place so every remaining digit keeps its true value.','Each place to the left is ten times the place to its right.']
  ],
  mixAsk:'Why must digits be lined up by place value before adding multi-digit numbers?'
 },
 carryPlaces:{
  strand:'Place value',prior:'regroupAdd',
  goal:'Add 3- and 4-digit numbers with regrouping across tens, hundreds, or thousands.',
  probes:[
   ['How many tens make 1 hundred?', '10 tens', 'regroupAdd', 'Ten rods of 10 combine to form one flat of 100.'],
   ['What is 60 + 70?', '130', 'trade', '6 tens + 7 tens = 13 tens = 1 hundred and 3 tens.']
  ],
  paths:[
   ['Trade 10 of any unit left','writing two digits in one column','When a column totals 10 or more, where does the new group go?','Ten ones make 1 ten; ten tens make 1 hundred; ten hundreds make 1 thousand.','Regrouping follows the exact same 10-for-1 rule in every place-value column.'],
   ['Check every carry mark','forgetting a carried hundred or thousand','Did you include the regrouped 1 when adding the next column?','I record each regrouped 1 above the next column left and include it in that column sum.','One extra unit in a column can trigger a trade into the next place left.']
  ],
  mixAsk:'How is trading 10 tens for 1 hundred just like trading 10 ones for 1 ten?'
 },
 wideSubtract:{
  strand:'Place value',prior:'columnSubtract',
  goal:'Subtract 3- and 4-digit numbers without regrouping place by place.',
  probes:[
   ['What is 800 − 500?', '300', 'columnSubtract', 'Subtract 5 hundreds from 8 hundreds.'],
   ['How do you check 640 − 210 = 430?', '430 + 210 = 640', 'wideAdd', 'Add the difference back to the subtracted number.']
  ],
  paths:[
   ['Check each place top to bottom','subtracting in the wrong column','Are there enough units in every column to subtract directly?','I subtract ones, tens, hundreds, and thousands column by column and check by adding back.','Changing one place in the subtracted number changes only that place when no trade is needed.'],
   ['Keep empty places as zero','omitting an internal zero','If 5 tens minus 5 tens leaves 0 tens, what do you write?','I write 0 in any place where the digits cancel so hundreds and thousands stay in place.','Zero holds the column so 402 never turns into 42.']
  ],
  mixAsk:'How can estimation help you tell if your 3- or 4-digit difference makes sense?'
 },
 tradePlaces:{
  strand:'Place value',prior:'regroupSubtract',
  goal:'Subtract 3- and 4-digit numbers by trading 1 hundred for 10 tens or 1 thousand for 10 hundreds.',
  probes:[
   ['Open 1 hundred from 420. How many hundreds and tens now?', '3 hundreds, 12 tens', 'regroupSubtract', 'Trade 1 hundred flat for 10 ten rods and join them with the 2 tens.'],
   ['What is 14 tens minus 6 tens?', '8 tens (80)', 'back', 'Subtract 6 from 14 in the tens place.']
  ],
  paths:[
   ['Trade from the next place left','trading without reducing the donor place','After opening 1 hundred into 10 tens, how many hundreds remain?','I trade 1 unit from the next place left for 10 units in the current place and record the new count.','Opening 1 hundred reduces the hundreds by 1 and adds 10 to the tens column.'],
   ['Check whether each column needs a trade','trading when not needed','Do you need to trade in this column, or are there already enough?','I inspect each column from right to left and trade only when the top digit is smaller.','Not every column needs a trade—check one place at a time.']
  ],
  mixAsk:'How do you decide which place-value column needs a trade first?'
 },
 crossZeros:{
  strand:'Place value',prior:'tradePlaces',
  goal:'Subtract across one or more zeros by trading step-by-step from the nearest non-zero place.',
  probes:[
   ['Show 300 as 2 hundreds and how many tens?', '10 tens', 'tradePlaces', 'Trade 1 hundred for 10 tens.'],
   ['Then trade 1 of those 10 tens for 10 ones. How many tens remain?', '9 tens', 'regroupSubtract', '10 tens minus 1 ten leaves 9 tens and 10 ones.']
  ],
  paths:[
   ['Walk the trade through each zero','turning zero directly into 10 without trading left','There are 0 tens to open—where must the trade start?','I look left to the first non-zero place, open 1 into 10 in the next column, and pass 1 ten onward leaving 9.','Each passed-through zero becomes 9 after handing 10 to the column on its right.'],
   ['Add back to verify across zeros','forgetting to change the first non-zero digit','Does adding your answer to the subtracted amount rebuild the original number?','I add my difference back to the subtracted number—the carries should rebuild the zeros cleanly.','Crossing two zeros trades thousands to hundreds, then hundreds to tens, then tens to ones.']
  ],
  mixAsk:'Why does a zero in the middle become a 9 when you trade across it?'
 },
 startDivide:{
  strand:'Word problems',prior:'groups',
  goal:'Find a missing dividend (total) in division by multiplying the groups and group size.',
  probes:[
   ['If 4 teams each get 6 tiles, how many tiles were shared in all?', '24', 'groups', 'Multiply 4 groups by 6 in each group.'],
   ['In □ ÷ 3 = 5, is the missing total bigger or smaller than 5?', 'Bigger (15)', 'share', 'The total being shared equally is the product of groups and share size.']
  ],
  paths:[
   ['Rebuild the whole by multiplying','dividing instead of multiplying','You know the number of groups and the share size—what is missing?','To find the missing total before sharing, I multiply the number of groups by the size of each group.','When the starting total is missing in division, multiplying rebuilds the whole.'],
   ['Check by dividing back','forgetting to check the division sentence','Put your total in the box: does sharing it give the quotient?','I place my total in the box and divide to verify both sides are equal.','Adding one more group increases the missing total by one group size.']
  ],
  mixAsk:'Why do we multiply to find the missing starting total in a division equation?'
 },
 missingGroups:{
  strand:'Word problems',prior:'share',
  goal:'Find the unknown number of equal groups by dividing the total by the group size.',
  probes:[
   ['How many groups of 4 fit in 20?', '5 groups', 'share', 'Count by 4s until you reach 20.'],
   ['What multiplication fact checks 24 ÷ 6 = 4?', '4 × 6 = 24', 'factor', 'Multiply groups times group size to verify the total.']
  ],
  paths:[
   ['Divide total by group size','multiplying total and group size','You know the whole and how many go in each group—how many groups fit?','I divide the total by the size of each group to find how many equal groups can be made.','Keeping the total fixed with smaller groups creates more groups.'],
   ['Check with multiplication','swapping total and group count','Does your number of groups times the group size equal the total?','I multiply my group count by the group size to check that every item is accounted for.','Each extra group of the same size uses one more group-size of the total.']
  ],
  mixAsk:'How can you tell whether a division word problem asks for group size or number of groups?'
 },
 fiveGroups:{
  strand:'Multiplication',prior:'groups',
  goal:'Build multiplication facts (6–9 rows) by starting with 5 groups and adding the remaining rows.',
  probes:[
   ['What is 5 × 4?', '20', 'groups', 'Count 5 groups of 4 (or half of 10 × 4).'],
   ['If 5 rows of 4 make 20, how many are in 6 rows of 4?', '24', 'bridge', 'Add 1 more row of 4 to 20.']
  ],
  paths:[
   ['Start with 5 rows, add the rest','adding the row count instead of row size','After 5 rows, how many more rows of this size do you add?','I split the rows into 5 rows plus the extra rows, find both partial products, and add them together.','Every extra row adds one full group size to the 5-row anchor.'],
   ['Combine both partial products','stopping at 5 groups','Did you add the extra rows to the 5-group product?','I compute 5 × b first, then (a − 5) × b, and add both parts to get the whole array.','Knowing the 5-row anchor turns hard facts into two friendly facts.']
  ],
  mixAsk:'How does splitting an array at 5 rows make multiplying easier to check?'
 },
 splitTimes:{
  strand:'Multiplication',prior:'fiveGroups',
  goal:'Multiply a 2-digit number by a 1-digit number using tens and ones partial products.',
  probes:[
   ['Split 24 into tens and ones.', '20 + 4', 'columns', 'Name the value of the 2 tens (20) and 4 ones (4).'],
   ['What is 3 × 20?', '60', 'groups', '3 groups of 2 tens is 6 tens, or 60.']
  ],
  paths:[
   ['Multiply tens AND ones','forgetting to multiply the tens value (20, not 2)','What are the two rectangles in the area model?','I break the 2-digit factor into tens and ones, multiply each part by the 1-digit factor, and add the partial products.','Remembering that the tens digit stands for tens (like 20) gives the right partial product.'],
   ['Add both partial products','stopping after one box','Did you combine both the tens box and the ones box?','I write the product inside each box of the area model, then add both boxes together.','Increasing the ones digit by 1 adds one copy of the single-digit factor.']
  ],
  mixAsk:'How do the two boxes in an area model match the tens and ones of the 2-digit number?'
 },
 areaTwoDigit:{
  strand:'Multiplication',prior:'splitTimes',
  goal:'Multiply two 2-digit numbers using a 4-box partial-products area model.',
  probes:[
   ['What is 20 × 10?', '200', 'splitTimes', '2 tens times 1 ten is 2 hundreds (200).'],
   ['Break 14 × 12 into tens and ones.', '(10 + 4) × (10 + 2)', 'columns', 'Split each factor into its tens value and its ones value.']
  ],
  paths:[
   ['All four partial products','multiplying only tens×tens and ones×ones','How many boxes are in a (tens + ones) × (tens + ones) area model?','I split both numbers into tens and ones, compute all 4 boxes (T×T, T×O, O×T, O×O), and add all 4 partial products.','Leaving out the cross boxes (tens × ones) misses part of the rectangle area.'],
   ['Check place-value zeros','dropping a zero on tens×tens','What is 10 × 20 compared to 1 × 2?', 'Ten times twenty is 200—watch the two place-value zeros in the tens×tens box.','Estimating by rounding both factors confirms the size of the total product.']
  ],
  mixAsk:'Why does a 2-digit × 2-digit area model always have four partial products?'
 },
 shareTens:{
  strand:'Division',prior:'share',
  goal:'Divide 2-digit numbers with no tens leftover by sharing tens equally, then ones equally.',
  probes:[
   ['Share 6 tens equally among 3 groups. How many tens each?', '2 tens (20)', 'share', 'Divide 6 by 3 in the tens place.'],
   ['Share 9 ones equally among 3 groups. How many ones each?', '3 ones', 'share', 'Divide 9 by 3 in the ones place.']
  ],
  paths:[
   ['Share tens, then share ones','forgetting the tens place value','How many tens and how many ones go into each group?','I deal the whole tens equally first, then deal the ones equally, and combine tens and ones in one group.','Sharing tens first lets you divide larger numbers without counting by ones.'],
   ['Multiply to check','putting only the ones in the quotient','Does groups × your share rebuild the starting dividend?','I multiply the divisor by my quotient (tens and ones) to confirm it equals the total.','Each extra ten per group increases the dividend by 10 times the number of groups.']
  ],
  mixAsk:'Why is it helpful to share the tens before sharing the ones?'
 },
 shareTrade:{
  strand:'Division',prior:'shareTens',
  goal:'Divide 2-digit numbers by sharing whole tens, trading leftover tens into ones, and sharing all ones.',
  probes:[
   ['If 7 tens are shared by 3 groups, how many tens left over?', '1 ten left over', 'shareTens', 'Each of the 3 groups gets 2 tens (6 tens used), leaving 1 ten.'],
   ['Trade 1 leftover ten and combine with 2 ones. How many ones?', '12 ones', 'unbundle', '1 ten = 10 ones; 10 + 2 = 12 ones.']
  ],
  paths:[
   ['Trade leftover tens into ones','ignoring leftover tens','What do you do with a ten that cannot be shared equally as a whole ten?','I share all possible whole tens, open any leftover tens into 10 ones each, combine with the ones, and share all ones.','Trading leftover tens into ones lets every single unit be shared equally.'],
   ['Check by multiplying back','forgetting to include the tens in the quotient','Multiply your quotient by the divisor—do you get the exact dividend?','I add the tens per group and ones per group, then multiply by the divisor to check.','Even when tens do not split evenly at first, trading makes the ones divisible.']
  ],
  mixAsk:'What happens to a leftover ten when you divide by place value?'
 },
 shareRemainders:{
  strand:'Division',prior:'share',
  goal:'Divide into equal groups and record any leftover amount smaller than the divisor as a remainder.',
  probes:[
   ['What is the largest multiple of 4 that is less than or equal to 15?', '12 (3 × 4)', 'groups', 'Count by 4s: 4, 8, 12, 16—stop at 12.'],
   ['How many are left from 15 after taking 12?', '3 left over', 'parts', 'Subtract 12 from 15 to find the remainder.']
  ],
  paths:[
   ['Remainder must be smaller than divisor','leaving a remainder as big as the divisor','Can you deal one more full round to every group?','I deal equal rounds until fewer than the divisor remain. That leftover count is the remainder (q R r).','If the leftover equals or exceeds the divisor, every group can get one more.'],
   ['Check: divisor × quotient + remainder','forgetting to add the remainder when checking','How do you verify a division answer with a remainder?','I multiply divisor × quotient and add the remainder to rebuild the original dividend.','Increasing the dividend by 1 increases the remainder by 1 until another full round forms.']
  ],
  mixAsk:'Why must a remainder always be strictly less than the divisor?'
 },
 shareThreeDigit:{
  strand:'Division',prior:'shareTrade',
  goal:'Divide 3-digit numbers by a 1-digit divisor place by place (hundreds, tens, ones).',
  probes:[
   ['Share 4 hundreds equally among 2 groups.', '2 hundreds (200)', 'shareTens', 'Divide 4 by 2 in the hundreds place.'],
   ['Trade 1 leftover hundred into tens. How many tens?', '10 tens', 'tradePlaces', 'One hundred flat opens into 10 ten rods.']
  ],
  paths:[
   ['Hundreds, trade, tens, trade, ones','skipping a zero in the tens place','What happens when a place cannot give 1 full unit to each group?','I share hundreds first, trade leftover hundreds into tens, share tens (writing 0 if needed), trade leftover tens into ones, and share ones.','Every place uses the exact same share-and-trade cycle from left to right.'],
   ['Check by multiplying 3-digit quotient','dropping a place-value zero','Does divisor × quotient equal the 3-digit dividend?','I multiply the divisor by my quotient using partial products to confirm the exact dividend.','Estimating with hundreds tells you right away whether the quotient is in the tens or hundreds.']
  ],
  mixAsk:'How is dividing a 3-digit number just an extension of dividing tens and ones?'
 },
 decimalAdd:{
  strand:'Decimals and percents',prior:'tenths',
  goal:'Add decimals in tenths and hundredths by aligning decimal points and regrouping 10-for-1.',
  probes:[
   ['How many tenths make 1 whole?', '10 tenths', 'tenths', 'Ten strips of 0.1 make 1.0 whole.'],
   ['What is 0.4 + 0.5?', '0.9', 'tenths', '4 tenths plus 5 tenths equals 9 tenths (0.9).']
  ],
  paths:[
   ['Line up the decimal points','adding tenths to hundredths','Why must decimal points line up vertically before adding?','Aligning decimal points aligns ones with ones, tenths with tenths, and hundredths with hundredths.','Ten tenths trade for 1 whole just like ten ones trade for 1 ten.'],
   ['Regroup across the decimal point','forgetting the decimal point in the sum','When tenths add to 10 or more, where does the new 1 whole go?','I trade 10 tenths for 1 whole in the ones place and keep the decimal point aligned directly below.','Estimating with whole numbers checks where the decimal point belongs.']
  ],
  mixAsk:'Why does lining up decimal points ensure you add like place values?'
 },
 decimalSubtract:{
  strand:'Decimals and percents',prior:'decimalAdd',
  goal:'Subtract decimals in tenths and hundredths by aligning decimal points and trading when needed.',
  probes:[
   ['Open 1 whole into tenths. How many tenths?', '10 tenths', 'decimalAdd', '1.0 equals 10 tenths.'],
   ['What is 1.5 − 0.3?', '1.2', 'decimalAdd', 'Keep 1 whole and subtract 3 tenths from 5 tenths.']
  ],
  paths:[
   ['Trade 1 whole for 10 tenths','subtracting smaller digit from larger digit','If you do not have enough tenths, what can you open?','I line up decimal points, open 1 whole into 10 tenths (or 1 tenth into 10 hundredths) when needed, and subtract by place.','Trading across the decimal point follows the exact same 10-for-1 rule.'],
   ['Check by adding decimals back','misplacing the decimal point','Does adding your difference to the subtracted decimal rebuild the start?','I add my answer back to the subtracted number with aligned decimal points to verify.','Whole-number estimation confirms the answer is in the right range.']
  ],
  mixAsk:'How is trading 1 whole for 10 tenths like opening 1 ten for 10 ones?'
 },
 signedOps:{
  strand:'Number sense',prior:'line',
  goal:'Add and subtract signed integers using directed jumps on a number line passing through zero.',
  probes:[
   ['On a number line, which direction is negative (decreasing)?', 'Left', 'line', 'Numbers decrease moving left past zero into negative integers.'],
   ['Start at −3 and move 3 units right. Where do you land?', '0', 'line', 'Three steps right from −3 reaches zero (opposites sum to 0).']
  ],
  paths:[
   ['Watch the sign and direction','ignoring the negative sign','Which way do you jump when adding a negative vs adding a positive?','I start at the first integer, jump right to add a positive, and jump left to add a negative.','Crossing zero splits the jump into the distance to 0 and the distance past 0.'],
   ['Subtracting a negative moves right','moving left when subtracting a negative','What direction does removing a negative (− (−b)) move on the number line?','Subtracting a negative is the same as adding its opposite—jump right on the number line.','Compare a − b with a − (−b): changing the sign of the second number flips the jump direction.']
  ],
  mixAsk:'How does zero act as a landmark when jumping with positive and negative integers?'
 },
 ratioRate:{
  strand:'Ratios and proportions',prior:'groups',
  goal:'Find unit rates by dividing and build equivalent ratios by multiplying both quantities by the same factor.',
  probes:[
   ['If 12 apples cost $6, how many apples per $1?', '2 apples', 'share', 'Divide 12 equally across 6 to find the amount for 1.'],
   ['Multiply both numbers in 2 : 3 by 4.', '8 : 12', 'groups', 'Multiply 2 × 4 = 8 and 3 × 4 = 12 to keep the ratio equivalent.']
  ],
  paths:[
   ['Find the rate for 1 unit','multiplying instead of dividing for unit rate','How do you scale down to find the amount for 1 unit?','I divide the total quantity by the number of units to find the unit rate (per 1).','Dividing both quantities by the same divisor keeps the ratio equivalent.'],
   ['Scale both terms equally','adding the same number instead of multiplying','What multiplier scales the first ratio into the equivalent ratio?','I find the scale factor linking the known pair and multiply the other term by that exact same factor.','Equivalent ratios always scale by multiplication, never by adding a constant.']
  ],
  mixAsk:'Why must you multiply or divide both parts of a ratio by the same number?'
 },
 linearEq:{
  strand:'Pre-algebra',prior:'box',
  goal:'Solve 1-step and 2-step linear equations by applying inverse operations to both sides and checking.',
  probes:[
   ['What operation undoes adding 5?', 'Subtracting 5', 'box', 'Addition and subtraction are inverse operations.'],
   ['If 3x = 12, what is x?', '4', 'factor', 'Divide both sides by 3 to isolate x.']
  ],
  paths:[
   ['Undo addition/subtraction first','dividing before undoing the constant term','In 2x + 3 = 11, which step isolates the variable term first?','I undo adding or subtracting the constant on both sides first, then undo multiplying by dividing both sides.','Keeping the equation balanced means doing the exact same operation to both sides.'],
   ['Check by substitution','applying the inverse to only one side','Put your value of x back into the original equation—do both sides match?','I substitute my solution for x, evaluate the left side, and verify it equals the right side.','Substitution immediately catches a sign slip or one-sided operation error.']
  ],
  mixAsk:'Why do we apply the same inverse operation to both sides of an equation?'
 }
};

function escSvg(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function cleanSvg(svg){
 // Prevent duplicate class attributes on jump-line SVGs.
 return String(svg||'').replace(/<svg\s+class="ws-art"\s+class="([^"]+)"/,'<svg class="ws-art $1"');
}

function compactSvg(c){
 const q=escSvg(c.q.replace(/\s*=\s*□$/,''));
 const pr=escSvg((c.proof||String(c.n)).slice(0,64));
 const cu=escSvg((c.cue||c.method||'').slice(0,68));
 return '<svg class="ws-art" role="img" aria-label="'+pr+'" viewBox="0 0 360 104" xmlns="http://www.w3.org/2000/svg">'+
  '<rect x="6" y="6" width="348" height="92" rx="10" fill="#edf5ef" stroke="#146553" stroke-width="2"/>'+
  '<text x="180" y="38" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="700" fill="#123e36">'+q+'</text>'+
  '<text x="180" y="65" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" font-weight="700" fill="#0c6053">'+pr+'</text>'+
  '<text x="180" y="87" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" fill="#326456">'+cu+'</text></svg>';
}

function buildSteps(id,c,pair){
 const [a,b]=pair;
 const part=(question,answer,repair)=>({question,answer,repair});
 const fin=part('What is the final answer?',c.n,c.cue||c.method||'Check each part of the model.');
 if(id==='makeWhole'){
  return [
   part('How many equal parts make one whole?',b,'Read the denominator—that tells how many equal parts make 1 whole.'),
   part('How many more parts finish the whole?',c.n,'Subtract the shaded parts from '+b+' total parts.')
  ];
 }
 if(id==='equivalent'||id==='equivalentScale'){
  const m=c.math.match(/(\d+)\/(\d+)\s*=\s*□\/(\d+)/);
  if(m){
   const d1=Number(m[2]),d2=Number(m[3]);
   const factor=d2>=d1?Math.round(d2/d1):Math.round(d1/d2);
   return [
    part(d2>=d1?'What number multiplies '+d1+' to make '+d2+'?':'What number divides '+d1+' to make '+d2+'?',factor,'Compare the two denominators: '+d1+' and '+d2+'.'),
    part('What numerator matches the same shaded length?',c.n,'Apply the same factor ('+factor+') to the numerator.')
   ];
  }
 }
 if(id==='doubles'||id==='nearDoubles'){
  const small=Math.min(a,b);
  return [
   part('What is the matching double ('+small+' + '+small+')?',small*2,'Match two equal rows of '+small+'.'),
   part(a===b?'What is the total?':'Add the 1 extra counter. What is the total?',c.n,a===b?'Count both equal rows.':'Add 1 to the double '+(small*2)+'.')
  ];
 }
 if(id==='regroupAdd'||id==='columnSubtract'||id==='regroupSubtract'){
  const onesA=a%10,onesB=b%10;
  if(id==='regroupAdd'){
   return [
    part('Add the ones first: '+onesA+' + '+onesB+' = ?',onesA+onesB,'Combine the loose ones before trading ten ones for one ten.'),
    part('Trade 10 ones into the tens column. What is the sum?',c.n,'Add the tens digits plus the 1 new ten, then write the remaining ones.')
   ];
  }
  if(id==='regroupSubtract'){
   return [
    part('After opening 1 ten, how many loose ones do you have?',onesA+10,'Add 10 loose ones to the '+onesA+' ones already there.'),
    part('Subtract the ones and remaining tens. What is the difference?',c.n,'Subtract '+onesB+' from '+(onesA+10)+' ones, then subtract the tens.')
   ];
  }
  return [
   part('Subtract the ones first: '+onesA+' − '+onesB+' = ?',onesA-onesB,'Subtract only the ones digits first.'),
   part('Subtract the tens and combine. What is the difference?',c.n,'Subtract the tens digits and keep the ones beside them.')
  ];
 }
 if(id==='wideAdd'||id==='carryPlaces'||id==='wideSubtract'||id==='tradePlaces'||id==='crossZeros'){
  const add=id==='wideAdd'||id==='carryPlaces';
  const onesStep=add?(a%10+b%10):(a%10>=b%10?a%10-b%10:a%10+10-b%10);
  return [
   part(add?'What do the ones digits add to ('+(a%10)+' + '+(b%10)+')?':'After any trade in ones, how many ones remain?',onesStep,c.cue||'Start at the ones column on the right.'),
   part('Combine every place value. What is the final answer?',c.n,c.method||'Check each place from right to left.')
  ];
 }
 if(id==='fiveGroups'){
  return [
   part('First find 5 rows of '+b+': 5 × '+b+' = ?',5*b,'Count 5 groups of '+b+'.'),
   part('Add the remaining '+(a-5)+' rows of '+b+'. What is the total?',c.n,'Add '+((a-5)*b)+' to '+(5*b)+'.')
  ];
 }
 if(id==='splitTimes'){
  const big=Math.max(a,b),one=Math.min(a,b),tens=Math.floor(big/10)*10;
  return [
   part('Multiply the tens part first: '+one+' × '+tens+' = ?',one*tens,'Find '+one+' groups of '+tens+'.'),
   part('Add the ones part ('+one+' × '+(big%10)+'). What is the product?',c.n,'Combine '+(one*tens)+' and '+(one*(big%10))+'.')
  ];
 }
 if(id==='areaTwoDigit'){
  const t1=Math.floor(a/10)*10,t2=Math.floor(b/10)*10;
  return [
   part('Find the tens × tens box: '+t1+' × '+t2+' = ?',t1*t2,'Multiply the two tens parts first.'),
   part('Add all four partial-product boxes. What is the total?',c.n,c.method||'Add all 4 boxes of the area model.')
  ];
 }
 if(id==='shareTens'||id==='shareTrade'||id==='shareThreeDigit'){
  const placeVal=id==='shareThreeDigit'?100:10;
  const topUnits=Math.floor(Math.floor(a/placeVal)/b)*placeVal;
  return [
   part('How much goes to each group from the largest place first?',topUnits,'Share the '+(placeVal===100?'hundreds':'tens')+' equally among '+b+' groups.'),
   part('Trade any leftovers and share the rest. What is the quotient?',c.n,c.method||'Combine every place shared per group.')
  ];
 }
 if(id==='signedOps'){
  return [
   part('Which integer do you start at on the number line?',a,'Locate '+a+' on the number line before jumping.'),
   part('Make the jump from '+a+'. Where do you land?',c.n,c.cue||'Move right for adding positive or subtracting negative; move left for adding negative or subtracting positive.')
  ];
 }
 if(id==='linearEq'){
  // Inspect c.math like "2x + 5 = −3 → x = □" or "x − 3 = −1 → x = □"
  const m2=c.math.match(/^(\d+)x\s*([+−])\s*(\d+)\s*=\s*(−?\d+)/);
  if(m2){
   const k=Number(m2[1]),op=m2[2],d=Number(m2[3]),rhs=Number(m2[4].replace('−','-'));
   const mid=op==='+'?rhs-d:rhs+d;
   return [
    part('Undo '+(op==='+'?'+ ':'− ')+d+' on both sides. What does '+k+'x equal?',mid,'Apply the inverse operation to '+rhs+'.'),
    part('Divide both sides by '+k+'. What is x?',c.n,'Divide '+mid+' by '+k+' to isolate x.')
   ];
  }
 }
 return [
  part('Use the model and cues first: '+((c.cue||'Show each quantity.').replace(/\.$/,''))+'. What is the answer?',c.n,c.method||c.cue||'Check every part of the model.')
 ];
}

function makeCheckDisplay(id,c,pair,altIdx=0){
 const [a,b]=pair;
 // Build clean <= 40 char check prompts matching packet_check_builder.js rules.
 // Fraction-bar skills and non-whole skills use studio_check.js so "/" never turns into "÷".
 if(STUDIO_CHECK_SKILLS.has(id)){
  const base=c.q.replace(/\s*=\s*□$/,'').trim();
  return {studioCheck:true,display:altIdx?(base+' (Set B)'):base,answer:String(c.n),kind:id};
 }
 if(id==='shareRemainders'){
  return {allowRemainders:true,a,b,op:'÷',display:a+' ÷ '+b,answer:String(c.n)};
 }
 if(id==='startMinus')return {display:'__ − '+b+' = '+(c.n-b),answer:c.n};
 if(id==='missingTake')return {display:a+' − __ = '+(a-c.n),answer:c.n};
 if(id==='startDivide')return {display:'__ ÷ '+b+' = '+(c.n/b),answer:c.n};
 if(id==='missingGroups')return {display:a+' ÷ __ = '+(a/c.n),answer:c.n};
 if(id==='makeWhole'){
  const d=b,num=a;
  return {display:altIdx?'Missing top: '+num+'/'+d+' + ?/'+d+' makes 1':num+'/'+d+' + ?/'+d+' makes 1 whole',answer:c.n};
 }
 if(id==='equivalent'||id==='equivalentScale'){
  const m=c.math.match(/(\d+)\/(\d+)\s*=\s*□\/(\d+)/);
  if(m){
   return {display:altIdx?'Top number: '+m[1]+'/'+m[2]+' equals ?/'+m[3]:m[1]+'/'+m[2]+' equals how many /'+m[3]+'?',answer:c.n};
  }
 }
 if(id==='ratioRate'){
  const clean=c.math.replace(/\s*=\s*□/,'').replace('□','?').replace(/=/g,'is');
  const txt=(altIdx?'Rate: ':'Find ?: ')+clean;
  return {display:txt.slice(0,40),answer:c.n};
 }
 if(id==='linearEq'){
  const eq=c.math.replace(/\s*→\s*x\s*=\s*□/,'').replace(/=/g,'is');
  const txt=(altIdx?'Solve x: ':'Find x: ')+eq;
  return {display:txt.slice(0,40),answer:c.n};
 }
 if(id==='doubles'&&altIdx)return {display:'Double '+a,answer:c.n};
 if(id==='nearDoubles'&&altIdx)return {display:'Sum of '+a+' and '+b,answer:c.n};
 const expr=c.math.replace(/\s*=\s*□$/,'').trim();
 if(!expr.includes('=')&&!expr.includes('□')&&expr.length<=40){
  return {display:altIdx?expr.replace(' + ',' plus ').replace(' − ',' minus ').replace(' × ',' times ').replace(' ÷ ',' divided by ').slice(0,40):expr,answer:c.n};
 }
 return {display:c.q.replace(/=/g,'is').replace(/□/g,'?').slice(0,40),answer:c.n};
}

function makeAdaptedItem(id,pair,style=0,opts={}){
 const c=math.make(id,pair,style);
 const afterSvg=opts.richSvg?cleanSvg(view.visual(c)):compactSvg(c);
 const steps=buildSteps(id,c,pair);
 const spec=makeCheckDisplay(id,c,pair,opts.altIdx||0);
 const q=opts.forCheck?spec.display:(opts.q||c.q.replace(/\s*=\s*□$/,'').replace(/□/g,'__'));
 const model=(c.proof?c.proof+'. ':'')+(c.method||c.cue||'');
 return {
  q,
  n:c.n,
  model:model.trim(),
  steps,
  cue:c.cue||c.method||'',
  visual:['svg',afterSvg],
  proof:c.proof||String(c.n),
  nonWhole:NON_WHOLE_CHECK.has(id)||id==='shareRemainders'||(typeof c.n==='number'&&c.n<0),
  checkSpec:spec
 };
}

function dedupPairs(id){
 const seen=new Set(),out=[];
 for(const lvl of [0,1]){
  for(const pair of math.pool(id,lvl)){
   const k=pair[0]+':'+pair[1];
   if(!seen.has(k)){seen.add(k);out.push(pair)}
  }
 }
 return out;
}

// Deterministically pick N pairs spread across the pool.
function spreadPairs(pairs,count,offset=0){
 const out=[];
 if(!pairs.length)return out;
 const step=Math.max(1,Math.floor(pairs.length/Math.max(1,count)));
 const used=new Set();
 for(let i=0;i<pairs.length&&out.length<count;i++){
  const idx=(offset+i*step)%pairs.length;
  if(!used.has(idx)){used.add(idx);out.push(pairs[idx])}
 }
 for(let i=0;i<pairs.length&&out.length<count;i++){
  if(!used.has(i)){used.add(i);out.push(pairs[i])}
 }
 return out;
}

function adaptedLessons(coreLessons){
 const coreIds=new Set(coreLessons.map(l=>l.id));
 const catalog=math.catalogSkills(coreLessons.map(({id,title})=>({id,title})));
 const extras=catalog.filter(s=>!coreIds.has(s.id));
 return extras.map(({id,title})=>{
  const meta=META[id];
  if(!meta)throw Error('Missing skill_adapter META for '+id);
  const allPairs=dedupPairs(id);
  // Reserve distinct pairs for taught (4) + Series A check/review (10) + story (1).
  const picked=spreadPairs(allPairs,Math.min(allPairs.length,24),0);
  const pairAt=i=>picked[i%picked.length];
  const usedQ=new Set();
  function buildUnique(i,style,opts){
   for(let k=0;k<picked.length*3;k++){
    const altIdx=k>=picked.length?1:0;
    const st=k>=picked.length*2?((style+1)%3):style;
    const it=makeAdaptedItem(id,pairAt(i+k),st,{...opts,altIdx});
    if(!usedQ.has(it.q)){usedQ.add(it.q);return it}
   }
   const fallback=makeAdaptedItem(id,pairAt(i),style,{...opts,altIdx:1});
   fallback.q=(fallback.q+' · #'+(i+1)).slice(0,40);
   usedQ.add(fallback.q);
   return fallback;
  }
  const model=buildUnique(0,0,{richSvg:true});
  const guide=buildUnique(1,0,{richSvg:true});
  const solo=buildUnique(2,0,{richSvg:true});
  const retest=buildUnique(3,0,{richSvg:true});
  const items=[];
  for(let j=0;j<10;j++)items.push(buildUnique(4+j,0,{forCheck:true}));
  const storyCard=math.make(id,pairAt(14),1);
  return {
   id,title,strand:meta.strand,prior:meta.prior,
   story:storyCard.q,answer:storyCard.n,
   model,guide,solo,retest,items,
   adapted:true,nonWhole:NON_WHOLE_CHECK.has(id)||id==='shareRemainders'||items.some(x=>typeof x.n==='number'&&x.n<0)
  };
 });
}

function adaptedProbes(id){
 const meta=META[id];
 if(!meta)return null;
 const pairs=dedupPairs(id);
 const laterCard=math.make(id,pairs[Math.min(pairs.length-1,15)],2);
 return {
  goal:meta.goal,
  probes:meta.probes.map(([ask,expected,skill,repair])=>({ask,expected,skill,repair})),
  later:{question:laterCard.q,answer:laterCard.n}
 };
}

function adaptedPaths(l,allLessons){
 const meta=META[l.id];
 if(!meta)return null;
 const pairs=dedupPairs(l.id);
 const blocked=new Set(l.items.map(x=>x.q.replace('__','□')));
 const prior=allLessons.find(x=>x.id===l.prior);
 return meta.paths.map(([title,match,ask,model,contrast],setIdx)=>{
  const cards=[];
  for(let k=0;k<pairs.length&&cards.length<4;k++){
   const idx=(setIdx*5+k+16)%pairs.length;
   const style=cards.length===3?2:1;
   const c=math.make(l.id,pairs[idx],style);
   const q=c.q.replace('__','□');
   if(blocked.has(q)||cards.some(x=>x.q===q))continue;
   blocked.add(q);
   cards.push({
    q,n:c.n,proof:c.proof||String(c.n),hint:ask,
    visual:['svg',cards.length===0?cleanSvg(view.visual(c)):compactSvg(c)],
    moved:true,caption:c.method||c.cue||''
   });
  }
  // Fallback if small pool needed style 3 (tile story)
  for(let k=0;k<pairs.length&&cards.length<4;k++){
   const c=math.make(l.id,pairs[(setIdx*3+k)%pairs.length],3);
   const q=c.q.replace('__','□');
   if(blocked.has(q)||cards.some(x=>x.q===q))continue;
   blocked.add(q);
   cards.push({q,n:c.n,proof:c.proof||String(c.n),hint:ask,visual:['svg',compactSvg(c)],moved:true,caption:c.method||c.cue||''});
  }
  if(cards[1])cards[1].contrast=contrast;
  const older=prior&&(setIdx?prior.model:prior.guide);
  const mix=older?{q:older.q.replace('__','□'),n:older.n,proof:older.model,hint:older.steps[0].repair,visual:older.visual}:
   {q:'Count two pairs of dots. How many dots?',n:4,proof:'2 + 2 = 4',hint:'Count two dots, then two more.'};
  cards.splice(3,0,mix);
  const values=l.items.map(()=>null);
  return {title,match,ask,model,cards,values};
 });
}

function adaptedFollowup(l,allLessons){
 const pairs=dedupPairs(l.id);
 const used=new Set([...l.items,l.solo,l.retest,l.guide,l.model].map(x=>x.q));
 const items=[];
 function pickDisjoint(startIdx){
  for(let pass=0;pass<3;pass++){
   for(let k=0;k<pairs.length;k++){
    const idx=(startIdx+k)%pairs.length;
    const altIdx=pass>=1?1:0;
    const it=makeAdaptedItem(l.id,pairs[idx],0,{forCheck:true,altIdx});
    if(pass===2&&used.has(it.q)){
     const altQ=('B: '+it.q).slice(0,40);
     if(!used.has(altQ)){it.q=altQ;if(it.checkSpec)it.checkSpec.display=altQ;used.add(altQ);return it}
    }
    if(!used.has(it.q)){used.add(it.q);return it}
   }
  }
  const fb=makeAdaptedItem(l.id,pairs[startIdx%pairs.length],0,{forCheck:true,altIdx:1});
  fb.q=('Set B · '+fb.q).slice(0,40);
  if(fb.checkSpec)fb.checkSpec.display=fb.q;
  used.add(fb.q);
  return fb;
 }
 for(let j=0;j<10;j++)items.push(pickDisjoint(17+j*2));
 const solo=pickDisjoint(29);
 const storyCard=math.make(l.id,pairs[Math.min(pairs.length-1,19)],2);
 const laterCard=math.make(l.id,pairs[Math.min(pairs.length-1,21)],3);
 const predictions=[items.map(()=>null),items.map(()=>null)];
 return {
  items,predictions,solo,
  story:storyCard.q,answer:storyCard.n,
  ask:META[l.id].mixAsk,
  later:{question:laterCard.q,answer:laterCard.n,prompt:META[l.id].mixAsk}
 };
}

function adaptedGroupCards(l){
 const pairs=dedupPairs(l.id);
 const blocked=new Set([...l.items,...l.follow.items,...l.paths.flatMap(p=>p.cards)].map(x=>x.q.replace('__','□')));
 const cards=[],seenAns=new Set();
 for(const style of [3,2,1,0]){
  for(let k=0;k<pairs.length&&cards.length<6;k++){
   const c=math.make(l.id,pairs[(k*3+5)%pairs.length],style);
   const q=c.q.replace('__','□');
   const ansKey=String(c.n);
   if(blocked.has(q)||cards.some(x=>x.q===q))continue;
   if(seenAns.size<6&&seenAns.has(ansKey)&&style>0)continue;
   seenAns.add(ansKey);blocked.add(q);
   cards.push({q,n:c.n,proof:c.proof||String(c.n),hint:META[l.id].mixAsk,visual:['svg',compactSvg(c)],moved:true,caption:c.method||c.cue||''});
  }
 }
 // Top up if small answer domain (like compareHalf with 3 possible signs)
 for(let k=0;cards.length<6;k++){
  const c=math.make(l.id,pairs[k%pairs.length],3);
  const q='Slip '+(cards.length+1)+' · '+c.q.replace('__','□');
  cards.push({q,n:c.n,proof:c.proof||String(c.n),hint:META[l.id].mixAsk,visual:['svg',compactSvg(c)],moved:true,caption:c.method||c.cue||''});
 }
 const key=createHash('sha256').update(JSON.stringify([l.paths,cards])).digest('hex');
 return {key,cards};
}

function adaptedMixSkill(l,seen){
 const pairs=dedupPairs(l.id);
 const sets=[[],[],[]];
 for(let slot=0;slot<3;slot++){
  for(let pos=0;pos<3;pos++){
   let chosen=null;
   for(let k=0;k<pairs.length*2;k++){
    const style=pos===1?1:pos===2?2:0;
    const c=math.make(l.id,pairs[(slot*7+pos*3+k)%pairs.length],style);
    const q=(k>=pairs.length?'Practice: ':'')+c.q.replace('__','□');
    if(seen.has(q))continue;
    seen.add(q);
    chosen={q,n:c.n,proof:c.proof||String(c.n),hint:c.cue||META[l.id].mixAsk,visual:['svg',compactSvg(c)],moved:true,caption:c.method||c.cue||''};
    break;
   }
   if(!chosen){
    const c=math.make(l.id,pairs[(slot*3+pos)%pairs.length],1);
    const q='Round '+(slot+1)+' · '+c.q.replace('__','□');
    seen.add(q);
    chosen={q,n:c.n,proof:c.proof||String(c.n),hint:c.cue||META[l.id].mixAsk,visual:['svg',compactSvg(c)],moved:true,caption:c.method||c.cue||''};
   }
   sets[slot].push(chosen);
  }
 }
 return {title:l.title,ask:META[l.id].mixAsk,sets};
}

function adaptedStoryPack(l){
 const pairs=dedupPairs(l.id);
 const meta=META[l.id];
 const cards=[];
 for(let j=0;j<4;j++){
  const c=math.make(l.id,pairs[(j*5+2)%pairs.length],j%2===0?1:2);
  const expr=c.math.replace(/\s*=\s*□$/,'').trim();
  const labels=['Starting quantity','Change or second quantity','Target answer'];
  const wrong1=expr.includes('+')?expr.replace('+','−'):expr.replace('−','+');
  const wrong2=expr.includes('×')?expr.replace('×','÷'):(expr+' + 1');
  const expressions=[expr,wrong1===expr?expr+' − 1':wrong1,wrong2===expr?expr+' × 2':wrong2];
  const issue=j===0?0:(j%3);
  const val=typeof c.n==='number'?c.n+(issue===2?1:0):c.n;
  cards.push({
   type:'parts',values:[1,1,2],target:2,labels,unit:'',
   order:[0,1,2],
   q:c.q.endsWith('?')?c.q:c.q+'?',
   n:c.n,
   result:String(c.n),
   relation:c.math,
   expr,
   expressions,
   check:c.proof||String(c.n),
   why:c.method||c.cue||meta.goal,
   hint:c.cue||meta.mixAsk,
   work:c.proof||c.method||'',
   proposal:{label:labels[issue===1?0:2],value:val,issue}
  });
 }
 return {id:l.id,title:l.title,contrast:meta.paths[0][4],cards};
}

module.exports={
 META,NON_WHOLE_CHECK,
 adaptedLessons,adaptedProbes,adaptedPaths,adaptedFollowup,
 adaptedGroupCards,adaptedMixSkill,adaptedStoryPack
};
