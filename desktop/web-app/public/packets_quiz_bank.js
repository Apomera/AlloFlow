/* Original classroom practice material. Each set has five independent rows:
   [suggested DOK, editable quiz line with * marking the key, teaching note].
   Codes reference selected skills, not full performance assessments. */
(function (root) {
  'use strict';
  var items = [];

  function set(grade, standard, skill, rows) {
    var subject = standard.indexOf('CCSS.MATH.') === 0 ? 'math' : standard.indexOf('CCSS.ELA.') === 0 ? 'ela' : 'science';
    rows.forEach(function (row, index) {
      items.push({
        id: standard + '-' + (index + 1), subject: subject, grade: grade,
        standard: standard, skill: skill, dok: row[0],
        line: '[STD:' + standard + '] [DOK:' + row[0] + '] ' + row[1],
        rationale: row[2]
      });
    });
  }

  set('K', 'CCSS.MATH.K.CC.B.5', 'Counting groups', [
    [1, 'Count the drum sounds. Boom, boom, boom. How many sounds? | 2 | *3 | 4', 'Touch one finger for each boom. Three fingers are up.'],
    [1, 'A train has these cars. Red, blue, red, green, blue. How many cars? | 3 | 4 | *5', 'Each color names one car. Count repeated colors too.'],
    [1, 'Count the bell sounds. Ding ding ding ding, ding ding ding ding, ding ding ding ding. How many? | *12 | 11 | 13', 'Count one sound at a time. Each pause comes after four sounds.'],
    [1, 'At the pond I see a duck, a fish, a frog and a snail. How many animals do I see? | 5 | 3 | *4', 'Count a duck, a fish, a frog and a snail once each.'],
    [1, 'Which line has exactly six hops? | hop hop hop hop hop | *hop hop hop hop hop hop | hop hop hop hop hop hop hop', 'Count once for each hop. Stop at six and check that no hops are left.']
  ]);
  set('K', 'CCSS.MATH.K.OA.A.2', 'Addition and subtraction stories within 10', [
    [1, 'Two gulls sit on a rock. One more lands. How many gulls are on the rock now? | 1 | 2 | *3', 'Start with 2 gulls and count on 1 to get 3.'],
    [1, 'There are 5 apples. We eat 2. How many are left? | *3 | 2 | 7', 'Take 2 from 5 and count the 3 that remain.'],
    [1, 'I have 4 red beads and 3 blue beads. Which number tells how many beads I have in all? | 1 | *7 | 6', 'Combine the two colors to get 4 + 3 = 7 beads.'],
    [2, 'A bus has 8 riders. At a stop, 3 get off. Which subtraction shows how many riders are left? | *8 − 3 = 5 | 8 − 5 = 3 | 5 − 3 = 2', 'The story starts with 8 and takes away 3 riders.'],
    [1, 'We need 10 cups for a snack. We have 6. How many more cups do we need? | 6 | 3 | *4', 'Count on from 6. Four more cups make 7, 8, 9, 10.']
  ]);
  set('1', 'CCSS.MATH.1.OA.A.1', 'Addition and subtraction stories within 20', [
    [1, 'A shelf holds 8 books. Jo puts 5 more on it. How many books are on the shelf? | *13 | 3 | 12', 'Add 2 to reach 10, then add the other 3.'],
    [1, 'A basket had 15 pears. Some were sold. There are 9 left. How many were sold? | 9 | *6 | 5', 'The missing part is 15 − 9 = 6.'],
    [1, 'Kai has 12 shells. Bea has 7. How many more shells does Kai have than Bea? | 19 | 7 | *5', 'Match 7 pairs of shells. Kai has 5 shells left over.'],
    [2, 'Some kids were playing. Then 4 joined them. Now there are 11 kids. How many were playing at first? | *7 | 15 | 8', 'Undo the joining. Take 4 away from 11.'],
    [2, 'The team needs 16 flags and has 9. Which equation finds the missing number of flags? | 16 + 9 = ? | *9 + ? = 16 | 9 − ? = 16', 'The 9 flags already there and the missing flags together make 16.']
  ]);
  set('1', 'CCSS.MATH.1.NBT.B.2', 'Tens and ones', [
    [1, 'What number has 3 tens and 4 ones? | *34 | 43 | 7', 'Three tens make 30. Four ones make 4.'],
    [1, 'In 68, what is the 6 worth? | 6 ones | 8 tens | *6 tens', 'The 6 is in the tens place, so its value is 60.'],
    [1, 'Which number has 5 tens and no ones? | 5 | *50 | 55', 'Five bundles of ten make 50.'],
    [1, 'Mia ties 10 sticks in one bundle and holds 7 loose sticks. How many sticks does she have? | *17 | 71 | 8', 'The bundle counts as 10 sticks, and 7 more make 17.'],
    [2, 'Owen says that 24 means 2 ones and 4 tens. What number did he describe? | 24 | *42 | 6', 'Four tens and two ones make 42. In 24 the 2 stands for tens.']
  ]);

  set('2', 'CCSS.MATH.2.NBT.B.5', 'Addition and subtraction within 100', [
    [1, 'What is 36 + 27? | 53 | 62 | *63 | 73', 'Add 20 to get 56, then add 7.'],
    [1, 'Find 82 − 46. | *36 | 44 | 46 | 54', 'Subtract 40 to get 42, then subtract 6.'],
    [2, 'To find 49 + 26, Sam first adds 50 + 26. What should Sam do next? | Add 10 | Subtract 10 | Add 1 | *Subtract 1', 'Changing 49 to 50 adds one extra. Take it back.'],
    [2, 'Which expression has the same value as 73 − 29? | 73 − 30 − 1 | *73 − 30 + 1 | 73 − 20 + 9 | 73 − 9 − 2', 'Subtracting 30 takes away one too many. Add 1 back.'],
    [2, 'For 58 + 34, Lucy adds 50 + 30 and 8 + 4. She gets 80 and 12. What is the total? | 82 | 90 | *92 | 812', 'The 12 ones make another ten and two ones, so 80 + 12 = 92.']
  ]);
  set('2', 'CCSS.MATH.2.MD.C.8', 'Money and change', [
    [1, 'A pouch has a quarter, a dime and a nickel. How much is in it? | 35¢ | *40¢ | 45¢ | 50¢', 'The coins are worth 25¢, 10¢ and 5¢.'],
    [2, 'A sticker costs 37¢. Which coins pay exactly for it? | 3 dimes and 2 pennies | *1 quarter, 1 dime and 2 pennies | 1 quarter and 2 nickels | 4 dimes', '25¢ + 10¢ + 2¢ = 37¢.'],
    [1, 'Max spends 65¢ from a dollar. How much is left? | *35¢ | 45¢ | 55¢ | 65¢', 'One dollar is 100¢. Count up 5¢ to 70¢, then 30¢ more to 100¢.'],
    [2, 'A puzzle costs $7. Ada pays with a $5 bill and three $1 bills. How much change is due? | $2 | $3 | *$1 | $0', 'Ada pays $8, which is $1 more than the price.'],
    [2, 'A pen costs 60¢. Zia has two quarters. Which single coin would give her exactly enough? | Nickel | Penny | Quarter | *Dime', 'Two quarters give her 50¢. She needs a dime worth 10¢.']
  ]);
  set('3', 'CCSS.MATH.3.OA.A.3', 'Multiplication and division in equal groups', [
    [1, 'A carton holds 6 rows of 4 plums each. How many plums are there? | *24 | 10 | 20 | 28', 'The array has 6 groups of 4 plums, so 6 × 4 = 24.'],
    [1, 'Share 35 markers equally among 5 tables. How many markers go on each table? | *7 | 5 | 6 | 8', '35 ÷ 5 = 7. Check with 5 × 7.'],
    [1, 'A baker packs 48 rolls in bags of 8. How many bags are filled? | 5 | *6 | 7 | 8', 'Count groups of 8 up to 48. Six groups use all the rolls.'],
    [2, 'Which problem can be solved with 7 × 9? | 7 shells and 9 more shells | 9 shells shared by 7 people | 9 shells with 7 given away | *7 jars with 9 shells in each', 'Only the jars describe 7 equal groups of 9.'],
    [2, 'There are 72 seats in equal rows of 9. Which equation finds the number of rows? | 72 × 9 = ? | 72 − 9 = ? | *? × 9 = 72 | 9 + ? = 72', 'The number of rows times the seats per row equals all 72 seats.']
  ]);
  set('3', 'CCSS.MATH.3.NF.A.3', 'Equivalent fractions and comparisons', [
    [1, 'Which fraction equals 1/2? | 1/4 | 2/6 | 3/8 | *2/4', 'Cut each half into two equal parts. A half now covers two fourths.'],
    [2, 'Two crackers are the same size. Which piece is larger, 1/3 of one cracker or 1/6 of the other? | *1/3 | 1/6 | They are equal | It cannot be decided', 'A third is a larger piece than a sixth of the same whole.'],
    [1, 'Which point on a number line is at the whole number 2? | 2/3 | 3/3 | 4/3 | *6/3', 'Three thirds reach 1 and six thirds reach 2.'],
    [2, 'What makes 5/8 greater than 3/8 when the wholes match? | 8 is larger than 3 | The eighths in 5/8 are bigger | *It counts two more equal eighths | It has a larger denominator', 'Both amounts use the same size pieces. Compare how many pieces each counts.'],
    [3, 'Pia ate 1/2 of one melon. Kit ate 2/4 of a different melon. Pia says they ate the same amount. Which reply is strongest? | Pia ate more because one half is larger than one fourth | *We need both melon sizes to compare amounts fairly | Kit ate more because he ate two parts instead of one | Equal fractions of any two melons must weigh the same', 'The fractions are equivalent, but a larger whole gives a larger amount for the same fraction.']
  ]);
  set('4', 'CCSS.MATH.4.NBT.B.5', 'Multi-digit multiplication', [
    [1, 'Find 306 × 7. | 2,102 | 2,112 | *2,142 | 2,202', '300 × 7 = 2,100 and 6 × 7 = 42.'],
    [1, 'What is 24 × 16? | 144 | *384 | 344 | 404', 'Multiply 24 by 10 and by 6, then add 240 and 144.'],
    [2, 'Which sum of partial products gives 38 × 24? | 600 + 120 + 16 + 32 | 60 + 120 + 160 + 32 | 600 + 12 + 160 + 32 | *600 + 120 + 160 + 32', 'Use 30 × 20, 30 × 4, 8 × 20 and 8 × 4.'],
    [2, 'For 1,204 × 5 a student adds 5,000 + 100 + 20. Which product needs correcting? | *200 × 5 should give 1,000 | 4 × 5 should give 200 | 1,000 × 5 should give 500 | 0 × 5 should give 5', 'The 2 represents 200. Its product with 5 is 1,000.'],
    [1, 'A printer makes 47 posters a day for 13 days. How many posters does it make? | *611 | 141 | 571 | 631', 'Ten days give 470 and 3 more give 141. The total is 611.']
  ]);
  set('4', 'CCSS.MATH.4.MD.A.3', 'Rectangle area and perimeter', [
    [1, 'A rectangular card is 12 cm long and 5 cm wide. What is its area? | 17 cm² | 34 cm² | *60 cm² | 120 cm²', 'Multiply the side lengths to count 60 square centimeters.'],
    [1, 'How much fence goes all the way around a rectangular pen 9 m by 6 m? | *30 m | 15 m | 54 m | 108 m', 'Perimeter is 9 + 6 + 9 + 6 = 30 m.'],
    [1, 'A rectangle has area 72 square feet and length 12 feet. What is its width? | 5 ft | *6 ft | 8 ft | 9 ft', 'Divide 72 square feet by 12 feet to find 6 feet.'],
    [2, 'A frame has perimeter 36 inches and width 7 inches. How long is it? | 29 in | *11 in | 22 in | 18 in', 'Half of 36 is 18. Subtract the width, 7, to get the length.'],
    [3, 'A gardener has 24 m of fence. Which pair disproves the claim that all rectangles with this perimeter have the same area? | 4 by 6 and 5 by 5 | 3 by 9 and 9 by 3 | 6 by 6 and 6 by 7 | *4 by 8 and 5 by 7', 'Both 4 by 8 and 5 by 7 have perimeter 24, but their areas are 32 and 35 square meters.']
  ]);
  set('5', 'CCSS.MATH.5.NF.A.2', 'Adding and subtracting fractions in stories', [
    [1, 'A trail has a 1/2-mile climb and a 1/3-mile descent. What is the total distance? | 2/5 mile | 2/6 mile | 3/5 mile | *5/6 mile', 'Write both in sixths and add 3/6 + 2/6.'],
    [1, 'A jug held 7/8 liter of water. Nia poured out 1/4 liter. How much is left? | *5/8 liter | 6/8 liter | 3/8 liter | 6/4 liters', 'One quarter is two eighths. Subtract 2/8 from 7/8.'],
    [1, 'Kai needs 2 cups of oats. He has 1 2/3 cups. How much more does he need? | 2/3 cup | 1/2 cup | *1/3 cup | 1 1/3 cups', 'Two cups are six thirds and 1 2/3 cups are five thirds.'],
    [2, 'Ina swam 3/5 km on Monday and 3/4 km on Tuesday. How far did she swim in all? | 6/9 km | 6/20 km | *1 7/20 km | 1 3/20 km', '12/20 + 15/20 = 27/20, which is 1 7/20.'],
    [3, 'Two pieces of ribbon measure 5/6 m and 7/8 m. A student says the total is 12/14 m. Which estimate rules that out? | Each piece is shorter than 1 m, so the sum is under 1 m | *Each piece exceeds 1/2 m, so the sum must exceed 1 m | Both pieces are near 1 m, so their sum equals 2 m | The pieces use different denominators, so estimates cannot apply', 'Both pieces are longer than half a meter. Their sum exceeds 1 m, yet 12/14 is less than 1.']
  ]);
  set('5', 'CCSS.MATH.5.MD.C.5', 'Volume of rectangular prisms', [
    [1, 'A box is 8 cm long, 3 cm wide and 4 cm high. What is its volume? | 15 cm³ | *96 cm³ | 48 cm³ | 24 cm³', 'The base has 24 square centimeters. Multiply by 4 cm to get 96 cm³.'],
    [1, 'A rectangular tank has base area 18 square feet. Water fills it to a depth of 5 feet. What volume of water is in the tank? | 23 ft³ | 36 ft³ | 180 ft³ | *90 ft³', 'Multiply the base area by the depth of water.'],
    [1, 'A rectangular prism holds 120 unit cubes in 6 equal layers. How many cubes are in one layer? | *20 | 24 | 114 | 720', 'Divide 120 by 6 equal layers.'],
    [2, 'Two solid blocks are joined without overlap. One measures 4 by 3 by 2 cm and the other 2 by 2 by 3 cm. Find their total volume. | 16 cm³ | 24 cm³ | 30 cm³ | *36 cm³', 'The separate volumes are 24 cm³ and 12 cm³. Add them.'],
    [3, 'A builder doubles the length of a box and halves its width, keeping the same height. How does the volume change? | It doubles because the length doubles | It halves because the width halves | *It stays fixed because base area is unchanged | It quadruples because two sides change', 'The length factor of 2 and width factor of 1/2 cancel. Height and base area stay fixed.']
  ]);

  set('6', 'CCSS.MATH.6.RP.A.3', 'Ratio reasoning, unit rates and percent', [
    [1, 'Six notebooks cost $9. At that rate, what is the cost per notebook? | $0.67 | $1.25 | $1.75 | *$1.50', 'Divide the total cost by 6 notebooks.'],
    [2, 'A paint mix uses 2 parts blue to 5 parts white. How much blue should go with 20 cups of white? | *8 cups | 10 cups | 12 cups | 50 cups', 'The amount of white is multiplied by 4. Scale the blue by that same factor.'],
    [1, 'A club has 40 members. If 35% walked to the meeting, how many walked? | 5 | 12 | *14 | 26', '10% is 4 students, so 30% is 12 and 5% adds 2.'],
    [2, 'A map scale shows 3 cm for 12 km. Two parks are 7 cm apart on this map. How far apart are they? | 16 km | 21 km | 24 km | *28 km', 'Each centimeter stands for 4 km. Multiply by 7.'],
    [2, 'Which ticket pack is the better buy per ticket, 6 for $15 or 8 for $19? | 6 for $15 because the total cost is less | *8 for $19 because 24 tickets cost $57 instead of $60 | 6 for $15 because 15 ÷ 6 is larger than 19 ÷ 8 | 8 for $19 because every larger pack costs less per ticket', 'Compare equal numbers of tickets. Four small packs cost $60, while three large packs cost $57.']
  ]);
  set('6', 'CCSS.MATH.6.EE.B.7', 'One-step equations', [
    [1, 'Solve x + 9 = 24. | 33 | *15 | 17 | 3', 'Subtract 9 from both sides. Check 15 + 9 = 24.'],
    [1, 'What value of m makes 7m = 63 true? | 7 | 56 | 70 | *9', 'Divide both sides by 7 to find m.'],
    [2, 'Four equal lengths of rope measure 18 meters altogether. Which equation finds the length r of each piece? | *4r = 18 | r + 4 = 18 | 18r = 4 | r ÷ 4 = 18', 'Each of four pieces contributes r meters to the total.'],
    [1, 'A bottle holds 1.75 liters after 0.6 liter is added. How much water was in it at first? | 1.69 L | 2.35 L | *1.15 L | 1.25 L', 'Solve x + 0.6 = 1.75 by subtracting 0.60.'],
    [1, 'A 3/4-kilogram bag of oats costs $3. Which price p per kilogram solves (3/4)p = 3? | *$4 | $2.25 | $3.75 | $9', 'Divide 3 by 3/4, or check that three quarters of $4 is $3.']
  ]);
  set('7', 'CCSS.MATH.7.RP.A.2', 'Proportional relationships', [
    [1, 'In the proportional relationship y = 2.5x, what is the constant of proportionality from x to y? | *2.5 | 0.4 | 1 | 0', 'For every nonzero x, dividing y by x gives 2.5.'],
    [2, 'Which set of points shows y proportional to x? | (1, 3), (2, 4), (3, 5) | (1, 4), (2, 8), (3, 10) | (1, 2), (2, 4), (3, 8) | *(1, 3), (2, 6), (3, 9)', 'Only one set gives the same ratio y/x at all three points. That ratio is 3.'],
    [2, 'A graph of cost versus pounds of rice is a straight line through (0, 0) and (1, 2.20). What does the second point tell you? | A dollar buys 2.20 pounds | Each order has a $2.20 fee | *One pound costs $2.20 | Each bag weighs 2.20 pounds', 'When the number of pounds is 1, the corresponding cost is the unit price.'],
    [2, 'A printer uses 15 mL of ink for 60 identical pages at a constant rate. Which equation relates ink i in mL to pages p? | i = 4p | i = p + 15 | *i = 0.25p | i = 60p', 'The unit rate is 15 ÷ 60 = 0.25 mL per page.'],
    [3, 'A bike costs $4 to unlock plus $3 per hour. A rider claims that cost and time are proportional because the hourly charge is constant. Which comparison directly tests whether doubling time doubles cost? | One hour costs $7, which is less than three hours at $13 | *One hour costs $7, but two hours cost $10 instead of $14 | The graph rises from left to right as the time increases | Each hour adds $3, giving $13 after the first three hours', 'Doubling the hours fails to double the total. The fixed fee changes the ratio of total cost to time.']
  ]);
  set('7', 'CCSS.MATH.7.NS.A.1', 'Adding and subtracting signed numbers', [
    [1, 'Evaluate −8 + 13. | −21 | −5 | *5 | 21', 'From −8 move 8 units to zero, then move 5 more units right.'],
    [1, 'Find 4 − (−7). | −11 | −3 | 3 | *11', 'Subtracting −7 is equivalent to adding 7.'],
    [1, 'At sunrise the air was −3.5°C. By noon it had warmed by 6°C. What was the noon temperature? | −2.5°C | *2.5°C | 3.5°C | 9.5°C', 'Compute −3.5 + 6 on a number line.'],
    [1, 'What is the distance between −4 and 9 on a number line? | 5 units | *13 units | −13 units | 36 units', 'Travel 4 units to zero and then 9 units to 9. Distance is nonnegative.'],
    [2, 'Which pair of changes would leave a balance exactly where it started? | *Take $8, then add $8 | Add $8, then add $8 | Take $8, then take $8 | Take $8, then add $6', 'The changes −8 and +8 are opposites, so their sum is zero.']
  ]);
  set('8', 'CCSS.MATH.8.EE.C.7', 'Linear equations in one variable', [
    [1, 'Solve 4x − 7 = 21. | 3.5 | *7 | 14 | 28', 'Add 7 to both sides, then divide 28 by 4.'],
    [1, 'Solve 3(x − 2) = x + 8. | *7 | 5 | 1 | 14', 'Expand to 3x − 6 = x + 8, giving 2x = 14.'],
    [2, 'How many solutions does 2(3x + 4) = 6x + 5 have? | Exactly one | Exactly two | *None | Infinitely many', 'Subtract 6x from both sides. The remaining statement 8 = 5 can never hold.'],
    [2, 'Which equation is true for every real x? | 5x + 2 = 7x | 5(x + 2) = 5x + 2 | 5x − 2 = 5x + 2 | *5(x + 2) = 5x + 10', 'Distributing 5 produces identical expressions on both sides.'],
    [3, 'Lea solves (x − 3)/2 = x/4 + 1 by writing 2x − 3 = x + 4 and gets x = 7. Which revision fixes her method? | Multiply only the x terms by 4, giving x = 4 | *Multiply all of x − 3 by 2, giving x = 10 | Subtract 3 from the right side first, giving x = 1 | Replace x/4 by 4x, giving x = −5/7', 'Multiplying both sides by 4 gives 2x − 6 = x + 4. Check that x = 10 gives 3.5 on both sides.']
  ]);
  set('8', 'CCSS.MATH.8.F.B.4', 'Linear functions, slope and initial value', [
    [1, 'The model h = 12 + 3t gives height in cm after t weeks. What is the starting height? | 3 cm | 9 cm | 15 cm | *12 cm', 'At the start, t = 0. Substitution gives h = 12.'],
    [1, 'A line passes through (2, 5) and (6, 17). What is its slope? | 2 | 4 | *3 | 12', 'The rise is 12 and the run is 4. Divide rise by run.'],
    [2, 'A tank starts with 90 liters and drains 4 liters per minute. Which function models liters L after t minutes until empty? | *L = 90 − 4t | L = 4 − 90t | L = 90 + 4t | L = 86t', 'The starting value is 90. The amount decreases by 4 each minute.'],
    [2, 'A linear function has f(2) = 7 and f(5) = 13. What is f(0)? | 2 | *3 | 5 | 7', 'The slope is 6/3 = 2. Go back two steps from 7 to get 3.'],
    [2, 'At 2 hours a rental costs $19 and at 5 hours it costs $37. A friend uses $9.50 per hour with no fee. Which linear model fits both observations? | $9.50 per hour because 19 ÷ 2 = 9.50 | $7.40 per hour because 37 ÷ 5 = 7.40 | $6 up front and $7 per hour because 37 − 19 = 18 | *$7 up front and $6 per hour because the extra 3 hours cost $18', 'The slope is $6 per hour. Subtract 2 × $6 from $19 to recover the $7 fee.']
  ]);
  set('Algebra 1', 'CCSS.MATH.HSA.REI.B.4', 'Solving quadratic equations', [
    [1, 'What are all real solutions of x² = 49? | 7 only | *−7 and 7 | −7 only | −49 and 49', 'Both positive and negative 7 square to 49.'],
    [1, 'Solve x² − 5x + 6 = 0. | −2 and −3 | −1 and −6 | *2 and 3 | 1 and 6', 'The factors are (x − 2)(x − 3). Either factor can equal zero.'],
    [2, 'Which equivalent equation completes the square for x² + 8x = 9? | (x + 4)² = 9 | (x + 8)² = 73 | (x + 4)² = 13 | *(x + 4)² = 25', 'Add the square of half of 8 to both sides. The right side is 9 + 16.'],
    [2, 'A rectangle has sides x and x + 3 meters and area 40 square meters. What is x? | *5 | 8 | −8 | 10', 'The equation factors as (x + 8)(x − 5) = 0. Only the positive root gives valid side lengths.'],
    [3, 'A student divides x² = 6x by x and reports only x = 6. Which critique identifies what was lost and why? | *Dividing assumes x is nonzero, but 0 also satisfies x(x − 6) = 0 | Dividing by x changes the sign, so only −6 works | A square always has two opposite roots, so −6 also works | The two sides share a factor, so all real values must work', 'Moving all terms to one side keeps the zero solution. The factors x and x − 6 give the two roots.']
  ]);
  set('Algebra 1', 'CCSS.MATH.HSF.LE.A.1', 'Linear versus exponential change', [
    [1, 'Which pattern describes exponential growth over equal time intervals? | Add 5 each hour | Subtract 5 each hour | Keep the amount fixed | *Multiply by 1.05 each hour', 'Growth by a fixed factor greater than 1 over equal intervals is exponential.'],
    [2, 'For consecutive months the amounts are 20, 30, 45, 67.5. Which rule fits? | Add 10 | Multiply by 2 | *Multiply by 1.5 | Add 15', 'Each ratio of consecutive terms is 1.5. The differences change.'],
    [2, 'A candle loses 2 cm of height each hour while it burns. Which description fits? | Exponential decrease by 2% | Exponential decrease by a factor of 2 | *Linear decrease by 2 cm | Linear increase by 2 cm', 'The same amount is subtracted in each hour.'],
    [2, 'A device loses 20% of its remaining value each year. What does the next year’s value equal? | *0.8 times last year’s value | Last year’s value minus $20 | 0.2 times last year’s value | Last year’s value divided by 0.8', 'Each year 80% of the current value remains.'],
    [2, 'Two models both start at 50 and give 60 after one day. One adds a constant amount each day. The other multiplies by a constant factor. Which day-two predictions distinguish them? | Both give 70 because both gained 10 | *Linear gives 70 and exponential gives 72 | Both give 72 because the first gain was 20% | Linear gives 72 and exponential gives 70', 'A fixed gain gives 60 + 10. A fixed ratio gives 60 × (60/50).']
  ]);

  set('K', 'CCSS.ELA.RL.K.1', 'Details in stories', [
    [1, 'Read or listen. “Rain taps the roof. Pip curls up in a box.” Where is Pip? | In a tree | On the roof | *In a box', 'The second sentence tells exactly where Pip curls up.'],
    [1, '“A fox and a hen race to the gate. The hen wins.” Who wins the race? | *The hen | The fox | The gate', 'The story names the hen as the winner.'],
    [1, '“Nell puts on red boots. Then she jumps in a puddle.” What color are the boots? | Blue | *Red | Green', 'Red describes the boots.'],
    [1, '“In the morning, Ava and Dad bake bread.” When do they bake? | At night | In the afternoon | *In the morning', 'The first words tell when the story happens.'],
    [2, '“Gus lost a mitten. He looked in his bag. There it was!” Which question can this story answer? | *Where did Gus find his mitten? | Who made the mitten? | What color was the bag?', 'The story tells where Gus found the mitten. It leaves the maker and the colors open.']
  ]);
  set('K', 'CCSS.ELA.RI.K.1', 'Details in informational text', [
    [1, '“A seal has flippers. It uses them to swim.” What helps a seal swim? | Wings | *Flippers | Paws', 'The word them refers to the flippers in the first sentence.'],
    [1, '“A bus has big wheels. A driver steers the bus.” Who steers the bus? | *The driver | A rider | A baker', 'The second sentence names the driver.'],
    [1, '“A robin can build a nest with grass and mud.” What can a robin use to build a nest? | Snow and ice | Rocks and sand | *Grass and mud', 'Both grass and mud appear in the sentence.'],
    [1, '“A leaf can turn yellow in the fall.” When can the leaf turn yellow in this sentence? | In spring | *In the fall | In summer', 'The words in the fall tell when.'],
    [2, '“A mail carrier puts letters in a mailbox.” What question does this answer? | Who wrote the letters? | How many letters are there? | *Where do the letters go?', 'The text gives a place, a mailbox.']
  ]);
  set('1', 'CCSS.ELA.RL.1.3', 'Characters, settings and events', [
    [1, '“In the library, Lila reads her dog a story.” Where does the story take place? | At a park | *In a library | At home', 'The opening words name the setting.'],
    [2, '“Ari saw a friend with no snack. He split his pear in two and gave her half.” Which word best describes Ari? | *Kind | Sleepy | Angry', 'Sharing half of his snack shows kindness.'],
    [1, '“A kite got stuck in a tree. A gust shook it loose. It fell at our feet.” What set the kite free? | *Wind | A bird | A ladder', 'A gust is a sudden rush of wind.'],
    [2, '“Mina filled a bucket with sand. Waves washed over her toes.” Where is Mina most likely playing? | In a gym | At a desk | *On a beach', 'Sand and waves are two clues to the setting.'],
    [1, '“Ben tried to tie his shoe. The knot fell apart. He tried again and again until it held.” What did Ben do when the knot came loose? | He got new shoes | *He kept trying | He stopped to eat', 'The words again and again show what Ben did when tying was hard.']
  ]);
  set('1', 'CCSS.ELA.RI.1.2', 'Main topics and supporting details', [
    [2, '“Buses carry many riders. Trains carry people too. Ferries take people across water.” What is the main topic? | *Ways people travel | How trains are built | Swimming in water', 'All three details name ways people get from place to place.'],
    [2, '“Bees, ants and butterflies are insects. Each has six legs.” Which title best fits? | How bees fly | Where ants live | *Insect legs', 'The text gives examples of insects and says how many legs each has.'],
    [1, '“A pencil has a tip for writing. Some pencils have an eraser to rub out marks.” What does the eraser do? | Makes the tip | *Rubs out marks | Holds the pencil', 'The second sentence gives the job of an eraser.'],
    [2, '“Musicians tap drums. They blow into horns. They pluck strings.” What are these sentences mostly about? | *Ways to make music | How to build a drum | Why strings break', 'Tapping, blowing and plucking each describe how musicians make sounds.'],
    [2, '“Rain fills ponds. It waters trees. It makes puddles in the street.” Which detail belongs in a retelling about what rain does? | Ducks can swim | Trees have bark | *Rain waters trees', 'Watering trees is one of the actions of rain named in the passage.']
  ]);
  set('2', 'CCSS.ELA.RL.2.2', 'Lessons in fables and stories', [
    [2, '“Mouse laughed when Ant offered to help. Later, Ant slipped through a tiny hole to unlock the gate for Mouse.” What lesson does Mouse learn? | Gates should stay closed | *Even a small friend can be helpful | Travel is best done alone', 'Ant’s small size makes it possible to rescue Mouse.'],
    [2, '“Rabbit rushed to build a raft and skipped the last knot. The logs drifted apart. This time she tied each rope with care.” What does Rabbit learn? | *Take time to do a job well | Never ride on a raft | Work fast to save rope', 'Skipping a step made the raft fall apart. Careful work fixes the problem.'],
    [2, '“Two goats met on a narrow bridge. Each stamped and refused to move. At last one backed up, and both crossed safely.” What lesson fits? | Stamping keeps you safe | Bridges are for one goat only | *Taking turns can solve a problem', 'The goats can both cross once one agrees to go second.'],
    [2, '“Crow found a shiny ring and longed to keep it. When she saw Otter searching, she returned it. Otter smiled, and Crow felt proud.” What message fits? | Hide the things you find | Rings bring good luck | *Honesty can feel good', 'Crow wanted to keep the ring, yet she feels proud when she returns it.'],
    [2, '“Fox bragged about a berry patch he had never seen. His friends followed him for hours and went home hungry.” Which lesson fits best? | Berries grow far away | *Speak honestly about what you know | Friends should never go on walks', 'Fox’s claim sends everyone on a fruitless search.']
  ]);
  set('2', 'CCSS.ELA.RI.2.3', 'Connections between steps and events', [
    [1, '“First fold the paper in half. Then draw half a heart along the fold. Cut along your line and open the paper.” Which step comes right after folding? | Open the paper | Cut the paper | *Draw half a heart', 'The step introduced by then follows the fold.'],
    [2, '“Seeds in this garden need water. After a week with no rain, the gardener used a hose.” Why did the gardener use a hose? | *The seeds still needed water | The rain washed the seeds away | A hose makes more sunlight', 'The need for water and the lack of rain explain the action.'],
    [2, '“Put the bowl under the strainer before pouring the juice. The bowl will catch the liquid.” Why does the order matter? | The bowl makes the juice sweet | *The juice could spill without the bowl | Pouring first makes a bigger bowl', 'The bowl must already be in place to catch what passes through.'],
    [2, '“Before a footbridge opened, people walked around the pond. Now they cross the bridge.” How did the bridge change travel? | People now swim across | People now take a boat | *People can walk across', 'Compare the earlier route around the pond with the new route across.'],
    [1, '“A caterpillar forms a chrysalis. Inside, its body changes. Later a butterfly comes out.” What happens while the animal is in the chrysalis? | It builds a second chrysalis | *Its body changes | It flies away', 'Inside connects the body changes with time spent in the chrysalis.']
  ]);

  set('3', 'CCSS.ELA.RL.3.3', 'Character traits, motives and actions', [
    [2, '“The first three paper planes fell straight down. Jay flattened each wing, changed a fold and tried once more.” Which trait do Jay’s actions show? | Impatience | Pride | Shyness | *Persistence', 'Jay adjusts the planes and keeps testing after repeated failures.'],
    [2, '“Leni knew the answer but saw her partner raising a hand for the first time. She put her own hand down.” What most likely motivates Leni? | *She wants her partner to have a turn | She has forgotten the answer | She wants to leave class early | She disagrees with her partner', 'Seeing her partner try to participate leads Leni to wait.'],
    [2, '“A gate creaked open. Omar tucked his chin into his scarf and stepped behind his big sister.” Which feeling best explains his movement? | Relief | Curiosity | Amusement | *Uneasiness', 'Hiding behind his sister after the creak suggests that Omar feels unsure or afraid.'],
    [2, '“Elise wrote down each turn on the hike. When fog hid the trail signs, she read her notes backward and led the class home.” How did her first action help later? | She made the signs easier to see | *She recorded a route the class could retrace | She warned the class about the fog | She discovered a shorter path', 'The recorded turns give Elise a way to retrace the original route.'],
    [3, '“Max told the coach he did not care if he ever made a free throw. He spent recess practicing free throws and asked for one last shot before the bell.” Which reading best fits both details? | He wants to quit because he ignores the score | He has mastered the skill because he takes a shot | *He may care about making a shot more than he admits because he gives up recess to practice | He dislikes practice because he asks to stop at the bell', 'The time Max chooses to spend improving suggests a stronger desire to do well than his words show.']
  ]);
  set('3', 'CCSS.ELA.RI.3.4', 'Informational vocabulary in context', [
    [2, '“The shallow pool barely covered the tops of our toes.” What does shallow mean here? | *Not deep | Ice cold | Very wide | Fast moving', 'The tiny amount of water above the toes gives a depth clue.'],
    [2, '“A nocturnal animal, such as an owl that hunts after sunset, rests during much of the day.” What does nocturnal mean? | Active at noon | Living in a tree | Having feathers | *Active at night', 'Hunting after sunset and resting during the day both point to night activity.'],
    [2, '“The museum will exhibit the old maps so visitors can see them.” What does exhibit mean? | *Put on display | Sell at a shop | Store in a box | Draw by hand', 'The purpose is for visitors to see the maps.'],
    [2, '“Our class will compare the two rocks. We will list ways they are alike and ways they differ.” What does compare mean? | Find the heavier of the two | Arrange the rocks by age | *Find what matches and differs | Describe only one rock', 'The next sentence explains what the class will do with both rocks.'],
    [2, '“The dry towel absorbs water. The water moves into tiny spaces in the cloth.” Which words could replace absorbs? | Sends away | *Soaks up | Heats up | Breaks apart', 'Water moving into the cloth shows that the towel takes it in.']
  ]);
  set('4', 'CCSS.ELA.RL.4.2', 'Theme and summary', [
    [2, '“Tia planted one seed in a bare lot. A neighbor planted three. By June, the whole street was sharing peas.” Which theme fits best? | June is the best month for planting | Gardens need daily care | Seeds can cost very little | *One small act can inspire a community', 'The story grows from one person planting to a neighborhood sharing.'],
    [2, '“Leo wanted the solo. When Ana earned it, he offered to practice with her. At the concert her first smile was for him.” Which theme emerges? | Practice guarantees a solo | *Friendship can matter more than winning | Performing is easier alone | Smiling hides disappointment', 'Leo helps a friend succeed even after losing the role he wanted.'],
    [2, '“Wind tore a page from Sal’s sketchbook. He chased it to the harbor. There he saw a boat lit by sunset and began a new drawing.” Which summary captures the main events? | Sal draws a sunset in his classroom | *A lost sketch leads Sal to a new subject | A boat carries Sal far from home | Sal finds the page and repairs his book', 'The loss sets Sal in motion and the harbor scene gives him a fresh subject.'],
    [3, '“Mara wanted to protect her sandcastle. Each wave washed away a tower. She finally sat back to watch how the water carved new shapes.” Which interpretation explains the change in Mara? | She learns to build higher because the waves erase towers | She values winning because she protects her castle | *She discovers beauty in changes she cannot stop | She stops caring about the sea because her work is gone', 'Mara shifts from trying to hold back the waves to noticing what the waves create.'],
    [2, '“In the poem, a tiny stream says, ‘I cannot move a mountain.’ A thousand mornings later it sings in a canyon.” What theme does the ending suggest? | *Small efforts can add up over time | Singing can solve every problem | Mountains are stronger than water | Mornings are always peaceful', 'The canyon at the end suggests a large change made gradually by a small stream.']
  ]);
  set('4', 'CCSS.ELA.RI.4.5', 'Informational text structure', [
    [2, '“In April workers marked the trail. In May they cleared brush. By June hikers could use the new path.” How is the information organized? | Cause and effect | Comparison | *Time order | Question and answer', 'The months put the work in chronological order.'],
    [2, '“Both buses and trains carry many people. Buses travel on roads, while trains run on tracks.” Which structure does this use? | Problem and solution | *Compare and contrast | Time order | Steps in a process', 'Both signals a similarity, and while introduces a difference.'],
    [2, '“The school garden dried out on weekends. To solve this problem, families took turns watering it.” What structure organizes this paragraph? | Order by location | Comparison | *Problem and solution | A list of examples', 'The author identifies a difficulty and describes a response to it.'],
    [2, '“Heavy rain loosened the soil. As a result, mud slid onto the path.” How are the ideas connected? | *Cause and effect | Two opinions | Compare and contrast | Question and answer', 'Rain loosening the soil explains why mud moved.'],
    [2, 'A writer describes the speed, price and size of both a ferry and a train. Which organizer would best show this structure? | A timeline of travel dates | A map of every station | A chain of causes and effects | *A side-by-side table of features', 'Use aligned categories to compare the two kinds of transportation.']
  ]);
  set('5', 'CCSS.ELA.RL.5.6', 'Narrator and point of view', [
    [2, '“I thought our show was ruined when the lights went out. I heard laughter but could see no faces.” What limits the narrator’s description? | *Hearing laughter without seeing faces | Knowing what every person thought | Watching from the back row | Having already seen the ending', 'The narrator can report sounds and personal fears, but darkness hides faces.'],
    [2, '“I lined up my lucky shells on the windowsill. Dad called them clutter.” What would most likely change if Dad told this scene? | *The shells might seem messy instead of special | The shells would have to be in the yard | Dad would know the child’s every thought | The scene would need a different time of day', 'The word clutter shows Dad values the collection differently.'],
    [2, '“From my place in the goal, the field looked endless. Every time the ball came close, my knees shook.” How does the speaker shape the scene? | A coach explains how both teams trained | A spectator compares the players’ speed | *A nervous goalkeeper makes the game feel tense | A referee explains the official rules', 'The speaker describes distance and physical reactions from the goal.'],
    [3, '“I had built the sled myself. It was perfect. One runner pointed left, but that just gave it character.” What does the narrator’s attitude do to the description? | It makes the narrator condemn all handmade sleds | It makes the narrator describe both runners equally | It proves the runner was meant to steer left | *Pride leads the narrator to praise a possible flaw', 'The narrator calls the sled perfect even while describing an uneven runner.'],
    [3, '“To me, the empty apartment sounded like adventure. My brother held his old house key and stared at the door.” How might the story differ if the brother narrated? | He would have to know the plans of every neighbor | *He might stress leaving home, given his attention to the old key | He would describe only the street, since he dislikes doors | He would sound equally excited, since both children moved', 'The old key suggests attachment to the previous home. His account could emphasize loss.']
  ]);
  set('5', 'CCSS.ELA.RI.5.8', 'Reasons and evidence in informational text', [
    [2, '“Our book exchange is popular. Students traded 180 books in its first week.” How does the second sentence support the first? | It tells where the exchange is | It explains how the books were made | *It gives a number showing active use | It lists rules for trading books', 'The number of trades offers evidence of participation.'],
    [2, '“The author says the hallway needs more coat hooks. On Monday, 12 coats were on the floor after every hook was filled.” What is the role of the Monday observation? | *It shows demand exceeds the space available | It gives the cost of installing hooks | It identifies the warmest coats | It explains why Monday was chilly', 'The full hooks and remaining coats show a shortage of hanging space.'],
    [2, '“The writer argues that a trail map should be posted at the fork. Three hikers took the wrong path there last week.” Which point do the hikers support? | The trail is too steep | The park should close early | The path needs more benches | *Visitors need directions at the fork', 'The specific wrong turns show a navigation problem at that location.'],
    [2, 'An article says the new ramp is easier to use and lasts longer. A visitor says, “I needed help on the old ramp. Now I can reach the door on my own.” Which point does that report support? | The ramp lasts longer | *The ramp is easier to use | The ramp costs less | The door is wider', 'The visitor describes independent use. The report gives no information about durability.'],
    [3, '“The club claims its repair day reduces waste. It says 34 broken lamps now work again and 90 people visited.” Which detail most directly supports the claim, and why? | Attendance, because it counts every discarded lamp | *Working lamps, because repaired items can stay in use | Attendance, because each visitor repaired a lamp | Working lamps, because they must use less electricity', 'The repair count connects directly to keeping useful objects out of the waste stream. Visitor count alone does not.']
  ]);

  set('6', 'CCSS.ELA.RL.6.4', 'Figurative language, meaning and tone', [
    [2, '“By noon, the playground was a frying pan.” What does the metaphor emphasize? | Its round shape | A cooking contest | *The intense heat | Its smooth surface', 'Comparing the playground to a hot pan makes the midday heat vivid.'],
    [2, '“The screen door whispered shut behind us.” How does whispered affect the tone? | It makes the exit seem violent | It suggests a crowd cheering | It makes the house feel busy | *It makes the exit feel secretive', 'A whisper suggests low volume and privacy, qualities transferred to the door.'],
    [2, '“A ribbon of headlights wound through the valley.” What image does ribbon create? | *A long, bending line of light | A flash of light above a ridge | Separate lights scattered at random | A single car stopped in the dark', 'A ribbon is long and flexible, like the winding line of lights.'],
    [2, '“She clutched the envelope.” What changes if held replaces clutched? | The grip seems more urgent | The envelope seems heavier | *The action feels less tense | The setting becomes clearer', 'Clutched suggests a tight grip. Held leaves out that intensity.'],
    [3, '“The sea hummed at dawn. By dusk it hammered the docks.” Which reading best accounts for both word choices? | Both sounds suggest a steady, comforting rhythm | *Sound shifts from soothing to forceful as the sea turns rough | The repeated h proves that the sea stays calm all day | The sea seems less active as the light fades', 'Hummed evokes gentle sound. Hammered adds force and repeated impacts, marking a change in mood.']
  ]);
  set('6', 'CCSS.ELA.RI.6.2', 'Central ideas and objective summaries', [
    [2, '“A library lends tools on Saturdays. Neighbors borrow drills for repairs and rakes for yard work. The same items serve many households.” Which central idea fits all three sentences? | *Tool lending lets neighbors share equipment | Drills are hard to repair | Saturdays are best for yard work | Every library has a tool shed', 'The borrowing examples show several households using shared tools.'],
    [2, '“A team counted birds in March and again in May. It recorded 12 species in March and 21 in May.” Which summary is objective? | March was a disappointing time to count | The most beautiful birds appeared in May | The team should skip March next year | *The team recorded more species in May than in March', 'The counts support a direct comparison without an opinion or recommendation.'],
    [2, '“Some public benches serve more than one purpose. One stores sports gear beneath the seat. Another has a roof that catches rain for plants.” How do the examples develop the main idea? | They rank two benches by cost | They trace the invention of benches | They explain why benches need roofs | *They show two uses beyond seating', 'Each example gives a distinct second use for a bench.'],
    [2, '“Before the repair, the clock lost a minute each day. Volunteers replaced a worn gear. It has kept time for a month.” Which detail is essential to explaining the improvement? | The clock had a face | *A worn gear was replaced | A month contains several weeks | Volunteers like clocks', 'The repair connects the earlier problem with the later accurate timekeeping.'],
    [3, '“The first survey counted only weekday riders. Weekend workers said it missed their trips. A second survey covered all seven days and recorded more late rides.” Which summary best explains the change without overclaiming? | Weekend workers caused all late travel | Seven days of surveys always double ridership | *Wider survey coverage revealed late trips the first count could miss | The first survey proved that weekday riders travel earlier', 'The change in who was counted explains a broader view of trips, without proving that actual travel habits changed.']
  ]);
  set('7', 'CCSS.ELA.RL.7.3', 'How setting, character and plot interact', [
    [2, '“Only one boat remained before the island ferry shut down for winter. Inez folded the unsigned letter and ran to the dock.” How does the setting shape the action? | The island gives Inez time to revise the letter | *The seasonal cutoff pressures Inez to act quickly | The dock keeps Inez from seeing the boat | The letter causes the ferry to stop for winter', 'The last boat creates a deadline that explains the sudden run.'],
    [2, '“Cal loved order. When a storm scattered the team’s supplies, he turned an empty tent into a labeled sorting station.” How does Cal’s trait affect the plot? | His fear creates the storm | He refuses to help until the tent is clean | *His preference for order guides the team’s recovery | His labels cause the supplies to scatter', 'Cal responds to disorder by organizing the supplies.'],
    [2, '“Their voices echoed down the stone corridor. The two friends exchanged a glance and began passing notes.” What role does the corridor play? | It reveals why the friends disagree | *Its echoes prompt the switch to written notes | It allows them to speak without being heard | It proves they have forgotten where to go', 'The echo makes spoken words travel, so the friends switch to silent notes.'],
    [3, '“Niko refused to ask directions. In his hometown he knew every shortcut. Here, identical market stalls filled three twisting streets. At closing time he was still looking for the gate.” What produces the conflict? | His skill at finding shortcuts makes other shoppers resent him | The market closes too early for anyone to find an exit | A familiar route keeps him close to home despite his search | *His self-reliance clashes with an unfamiliar, confusing place', 'The independence that worked at home becomes a problem when Niko encounters a maze of similar stalls.'],
    [3, '“The town posted every winning essay in the square. Rae had always entered for the applause. This year she signed a pen name, hoping someone would read past her famous last name.” How does the custom shape Rae’s choice? | *Public credit once appealed to her, but now she wants the writing judged on its own | The display keeps the essays private, allowing Rae to avoid writing | A new town rule forces every writer to choose a pen name | The promise of applause persuades Rae to use her family name', 'The same public display offers recognition and exposes Rae to judgments based on her family.']
  ]);
  set('7', 'CCSS.ELA.RI.7.8', 'Evaluating reasons and evidence', [
    [2, 'A writer argues that library hours should match bus arrivals. Which evidence is most relevant? | The number of seats in the library | The year the bus company began | The price of a library card | *A timetable with arrivals just after closing', 'The schedule directly connects the timing of arrivals to the proposed change.'],
    [2, '“The new water station is popular because its sign is blue.” What does the reasoning lack? | A precise description of the shade | *Evidence linking sign color to use | The location of the nearest store | A list of other colors', 'Popularity alone cannot establish that the color caused it.'],
    [2, '“Every seventh grader wants an art club. All six students I asked at the art table said yes.” Why is the evidence insufficient? | *The sample is small and drawn from one interest group | The students were asked about a school activity | The six students agreed with one another | The writer included an exact count', 'Students already at the art table may have different interests from the grade as a whole.'],
    [3, '“Our bicycle racks are always full, so adding racks will double the number of riders.” Which assessment separates what the evidence supports from what it leaves open? | Full racks establish exactly twice as many riders as spaces | The observation proves students prefer buses | *Full racks show current use, but do not measure how many more students would ride | Adding racks cannot affect ridership because existing racks are full', 'Occupied spaces show demand for those spaces. The size of any unmet demand requires separate evidence.'],
    [3, '“The quieter lunchroom improved concentration. Students scored higher after lunch this month.” Which new fact most weakens that inference? | Students eat lunch at the same time each day | The lunchroom has the same number of tables | The noise readings fell during the month | *The new tests used questions students had practiced twice', 'Easier or repeated material offers another explanation for higher scores, even if noise did decrease.']
  ]);
  set('8', 'CCSS.ELA.RL.8.6', 'Point of view, irony and suspense', [
    [2, 'The audience sees a guest slip the missing key into a vase. The detective says, “At least we can rule out the flowers.” What creates the irony? | The detective and guest disagree about flowers | *The audience knows the detective has dismissed the hiding place | The audience sees the key only after the detective finds it | The detective understands more than the audience', 'The audience has seen evidence the detective lacks.'],
    [2, 'Readers learn that an old bridge is closed. A cyclist who missed the sign plans to take that route to catch a train. What effect does this gap create? | *Suspense about catching the train | Relief that the route is clear | Certainty that the train will wait | Confusion about which person is riding', 'Readers can anticipate a delay that the cyclist has yet to discover.'],
    [2, '“I had kept the party completely secret,” says the narrator. The next scene shows the guest of honor quietly helping order the cake. What is the effect? | *Humor comes from the narrator’s misplaced confidence | Suspense comes from the cake’s price | The guest’s involvement confirms the narrator’s success | The scene reveals that the guest dislikes parties', 'Readers recognize a difference between the narrator’s certainty and what the guest actually knows.'],
    [3, 'In a play, Eli thinks a sealed note contains his dismissal. The audience has heard the manager dictate a promotion. Eli spends the scene composing a proud farewell. Which staging choice would most increase the dramatic irony? | Hide the manager’s earlier dictation from everyone | Let Eli read the promotion before writing | Remove the note and have both characters discuss the offer | *Keep the note unopened as Eli rehearses quitting in front of a mirror', 'The audience knows why the farewell is unnecessary. Delaying Eli’s discovery extends that contrast.'],
    [3, 'A novel alternates between two siblings. Each chapter shows one secretly selling a prized possession to replace the other’s lost bicycle. How does this structure affect readers? | It keeps readers as uninformed as each sibling | It confirms that each sibling knows the other’s plan | *It lets readers anticipate a double sacrifice neither sibling expects | It makes the sale of either possession seem accidental', 'Each sibling sees only one plan. Readers can combine both perspectives and foresee the outcome.']
  ]);
  set('8', 'CCSS.ELA.RI.8.5', 'How sentences build a paragraph', [
    [2, '“The old pier appeared sturdy. Beneath the boards, however, several beams had split. Inspectors closed it that afternoon.” What does the middle sentence do? | It repeats the first impression | *It reveals a hazard that led to closure | It lists alternatives to inspection | It changes the topic to a new pier', 'However introduces a hidden problem that accounts for the inspectors’ decision.'],
    [2, '“Small design changes can save time. For example, moving the return bin beside the exit cut our checkout line by a minute.” What does the second sentence contribute? | A competing argument | A definition of design | A question for further study | *An example supporting the claim', 'The bin placement and measured minute give a concrete example.'],
    [2, '“Where does rain go after it hits the roof? Gutters channel it into a pipe. The pipe feeds a storage barrel.” How does the opening sentence organize the rest? | It states a conclusion challenged by the next lines | It defines each part of the system | *It poses a question answered by a sequence of steps | It identifies an exception to the process', 'The next sentences trace the path requested by the opening question.'],
    [3, '“Complaints fell after the schedule changed. Ridership also fell by half. To compare months fairly, we calculated complaints per thousand rides.” What would be lost if the middle sentence disappeared? | The precise number of complaints before the change | Proof that the new schedule caused complaints to rise | *The reason raw totals could mislead and a rate was needed | A definition of how passengers are counted', 'The drop in ridership gives fewer opportunities for complaints. It motivates the switch to a rate.'],
    [3, '“Visitors praised the new entrance. Wheelchair users, however, reported that its heavy door was difficult to open. The museum added an automatic opener.” How does the second sentence refine the first? | *It limits the scope of the praise and identifies a barrier addressed next | It shows that every visitor disliked the entire entrance | It proves that the door became heavy after the praise | It changes the focus from visitor experience to ticket prices', 'The specific access issue qualifies the general praise and sets up the response.']
  ]);

  set('9–10', 'CCSS.ELA.RL.9-10.3', 'Conflicting motives and character development', [
    [2, '“Milan volunteered to introduce the poet he admired. In the wings, he handed his notes to a friend and asked her to stand by.” Which tensions best explain both actions? | Doubt about the poet and loyalty to the friend | Desire for a good grade and anger at the audience | *Eagerness to honor the poet and anxiety about speaking | Confidence in his memory and impatience with the poet', 'He seeks the public role, yet prepares someone else to step in.'],
    [3, '“Suri has always defended her brother. Finding his name on the forged pass, she leaves it on the principal’s desk, then waits outside to walk him home.” Which reading accounts for the whole sequence? | She abandons loyalty entirely once she sees the pass | Her silence shows that she wants to conceal the forgery | She wants the principal to suspect another student | *She accepts accountability while preserving personal support', 'Handing over the pass allows consequences. Waiting outside shows that her loyalty survives.'],
    [3, 'An editor requires every source to be named. A worker fears retaliation. After checking the worker’s account, the editor publishes the story without naming the worker. How does the encounter advance the plot? | It persuades the editor that verification is unnecessary | *It forces a choice between naming sources and protecting one, enabling publication | It gives the editor proof that every anonymous account is reliable | It ends the conflict by revealing the worker’s identity to readers', 'The editor changes one policy while keeping a check on accuracy, allowing the story to appear.'],
    [2, '“The captain kept calling the crew ‘my team.’ After the rescue, she corrected a reporter twice. ‘Our decision,’ she insisted. ‘Our ship.’” What change is most visible? | She shifts from trust to suspicion | She gives up responsibility for the ship | *She moves from claiming ownership to sharing credit | She becomes less willing to speak publicly', 'The repeated correction from my to our signals recognition of the crew’s contribution.'],
    [3, 'A runner hides an injury to keep her relay spot. When an injured teammate admits hiding her own injury for the same reason, the runner tells the coach about both injuries. What theme does the interaction most directly develop? | *Recognizing another person’s vulnerability can make honesty possible | Success depends on concealing every sign of weakness | Rivalry prevents teammates from understanding one another | Responsibility requires making decisions without consulting anyone', 'The runner’s choice changes after she hears her own fear expressed by someone else.']
  ]);
  set('9–10', 'CCSS.ELA.RI.9-10.8', 'Validity and sufficiency of arguments', [
    [2, '“Either we replace every textbook with a tablet next year or our school has rejected technology.” Which flaw most directly undermines the argument? | It relies on a sample that is too small | It attacks an opponent personally | It mistakes an effect for its cause | *It ignores options between two extremes', 'A school could adopt technology gradually or use a mix of resources.'],
    [3, '“Attendance rose after a new attendance app launched, so the app deserves all the credit.” The school also restored its bus route that week. Which analysis is strongest? | Restoring the route proves the app had no effect | *Both changes fit the timing, leaving their effects unclear | Rising attendance proves the route had no influence | A second change confirms the app was necessary', 'The two changes coincide, so timing alone cannot isolate what each contributed.'],
    [2, 'A city argues that its new crossing signal reduces pedestrian wait times. Which evidence most directly tests that claim? | Polls on how clear the signal looks at different times | Counts of vehicles at another intersection on the same street | *Before-and-after waits here at comparable times | Waits at other crossings with signals by the same company', 'The comparison measures the claimed outcome in the relevant place under similar conditions.'],
    [3, '“Most residents support the plan. We received 52 messages in favor and 8 against.” Which conclusion is warranted by those numbers alone? | *Supportive messages outnumbered opposing ones, but the senders may not represent residents | Exactly 52 residents support the plan because each message must be unique | More than half of all residents voted in favor | The city must have received an equal number of messages from every neighborhood', 'Voluntary messages describe the responses received. Representation and unique senders remain unknown.'],
    [3, 'A reviewer dismisses a cost study because the author once worked for the vendor. Which response best distinguishes a legitimate concern from faulty reasoning? | Ignore the connection because numbers cannot be biased | Accept the conclusion because the author knows the vendor | Reject every calculation because a past connection proves bias | *Disclose the connection and independently check the assumptions and figures', 'A potential conflict invites scrutiny, but the merits of the calculations still need examination.']
  ]);
  set('11–12', 'CCSS.ELA.RL.11-12.5', 'Literary structure and the effect of endings', [
    [3, 'A novel opens with the final vote to close a mill. It then recounts, in reverse order, the choices that led there. How does this structure most likely shape suspense? | The vote becomes unpredictable as the reader moves backward | *Attention shifts from the outcome to how it became possible | Earlier decisions lose relevance once the vote is known | Readers must decide whether the vote actually took place', 'Knowing the ending directs curiosity toward responsibility and the chain of earlier choices.'],
    [3, 'A play opens and closes with family dinners a year apart. At the end, the chair once occupied by the most talkative character remains empty. What does the repeated scene accomplish? | It suggests the family has forgotten the absent person | It removes any opportunity to compare past and present | *The repeated setting makes the character’s absence stand out | The second dinner erases the audience’s memory of the first', 'The unchanged ritual creates a frame against which the empty chair stands out.'],
    [2, 'A poem uses twelve long lines to describe a crowded station, then places the single word “Gone” on its own final line. What is the clearest effect of the break? | *It interrupts the crowded rhythm and gives departure sudden emphasis | It slows the opening description by adding more detail | It signals a shift into a regular pattern of rhyme | It makes the final observation less distinct than the rest', 'The isolated word creates a visual and rhythmic stop after sustained description.'],
    [3, 'A story alternates a judge’s formal ruling with letters from people affected by it. The ruling ends halfway through the final page. A letter occupies the rest. What does this closing arrangement emphasize? | The ruling and letters use identical standards of evidence | The judge has answered each writer individually | The ruling makes the consequences irrelevant to readers | *The legal decision ends before the human consequences do', 'The continued personal voice after the ruling draws attention to consequences beyond formal closure.'],
    [3, 'A comedy resolves every misunderstanding except one. In the final line, a messenger asks which of two identical doors to use, repeating the question that caused the original mix-up. What is the effect? | It proves the messenger has solved the problem | *It combines comic resolution with the possibility that confusion will recur | It removes the connection between the first and last scenes | It recasts the preceding action as a serious historical account', 'The final echo unsettles the tidy ending by bringing the original source of comedy back.']
  ]);
  set('11–12', 'CCSS.ELA.RI.11-12.6', 'Rhetoric, style and purpose', [
    [3, 'A speaker says, “You call it a vacant lot. I call it the only patch of sky our block can still claim.” How does the contrast serve the speaker’s purpose? | It presents an architectural survey as a neutral measurement | It concedes that the property has no current use | *It replaces the language of emptiness with a shared resource worth defending | It shifts responsibility for the land from the city to a single owner', 'The speaker reframes vacant as access to sky, inviting listeners to value public open space.'],
    [2, '“We measured the distance. We measured the cost. We never measured the time a child spends waiting.” How does repetition shape the criticism? | *It establishes a pattern of careful measurement, then exposes a significant omission | It suggests that no measurements have ever been taken | It makes the final sentence a technical definition of distance | It assigns equal attention to all three measures in the original study', 'Repeating we measured sets up the reversal introduced by never.'],
    [3, 'A transit advocate writes, “The service is wonderfully reliable. Every Friday, without fail, the last bus departs ten minutes before the late shift ends.” How does the style advance the argument? | Formal praise establishes that the schedule serves all workers | Statistical precision shows that the Friday delay is random | A neutral chronology avoids taking a position on the service | *Ironic praise turns consistency into evidence of a recurring failure', 'The second sentence changes the first from praise into a criticism of a predictably unusable schedule.'],
    [3, '“Yes, the archive costs money. So does forgetting. Ask the engineer who had to survey the same bridge twice.” What is the role of the example after the concession? | It withdraws the claim that the archive requires funding | *It makes the hidden cost of missing records concrete for skeptical readers | It claims that every bridge survey is wasteful | It establishes an exact budget for maintaining the archive', 'An avoidable second survey gives the audience a tangible cost to weigh against preservation.'],
    [3, 'A letter to a council begins, “Your map labels this a shortcut.” It ends, “Walk it at dusk with a stroller, then tell us how short it is.” How does the direct address serve the argument? | *It challenges officials to test an abstract label against lived conditions | It invites readers to verify a distance with surveying tools | It treats the council’s label as the only valid measure of access | It argues that a measured distance changes with the time of day', 'Addressing officials directly turns a map label into a claim they can examine from a traveler’s perspective.']
  ]);

  set('K', 'NGSS.K-LS1-1', 'What plants and animals need', [
    [1, 'A rabbit eats grass. A fox eats a mouse. What do both animals need? | *Food | A nest in a tree | The same meal', 'Grass and a mouse are different kinds of food for these animals.'],
    [2, 'A plant in the sun gets water and grows. A second plant in the sun gets no water and wilts. What seems to help the first plant? | A taller pot | A darker room | *Water', 'Both plants are in sunlight. Only the growing plant gets water.'],
    [2, 'A dog lapped water from a bowl. A bird sipped from a puddle. A child drank from a water bottle. What did all three need? | Seeds | *Water | A bowl', 'The dog, bird and child all drank water from different places.'],
    [2, 'The class waters two bean plants. The one by a bright window stays green. The one in a dark box turns pale. What does this suggest the plants need? | *Light | A box | More darkness', 'The plants both get water, but only the one in the light stays green.'],
    [2, 'A cow eats grass. A bee sips nectar from a flower. Where do both get this food? | *From plants | From rocks | From snow', 'Grass is a plant and flowers produce nectar.']
  ]);
  set('K', 'NGSS.K-ESS2-1', 'Patterns in local weather', [
    [1, 'Our weather chart says sun, sun, rain. On how many days did it show sun? | 1 | *2 | 3', 'Count the two times sun appears in the chart.'],
    [2, 'On three days, we wore coats in the morning and took them off at noon because we felt warmer. Which pattern did we notice? | Noon felt colder | It snowed each day | *Noon felt warmer', 'On all three days the class felt warmer at noon.'],
    [2, 'From Monday to Friday we saw rain, sun, rain, rain, sun. Which weather did we see most often? | *Rain | Sun | Snow', 'Rain appears on three days and sun on two.'],
    [1, 'Our flag hung still on Monday. On Tuesday it flapped in the wind. Which day was windy? | Monday | *Tuesday | Both days', 'The flag moved in the wind on Tuesday.'],
    [2, 'We want to know if mornings are often foggy at school. Which plan would help? | Look once at a cloud | Ask about a favorite season | *Check for fog each morning for a week', 'Observing several mornings can show whether fog keeps returning.']
  ]);
  set('1', 'NGSS.1-PS4-1', 'Sound and vibration', [
    [1, 'A drum skin moves quickly back and forth when it makes a sound. What is this motion called? | Rolling | Sliding | *Vibrating', 'A vibration is a repeated back-and-forth motion.'],
    [2, 'A guitar string hums as it wiggles. A finger gently stops the wiggle. What should happen to the hum? | It should get louder | *It should stop | It should last longer', 'Stopping the vibrating string stops the sound it produces.'],
    [1, 'A paper scrap on a speaker jumps when music plays. It rests when the music stops. What did we observe? | The paper changed color | *The paper moved with the music | The paper grew larger', 'The scrap moves when the speaker is producing sound.'],
    [2, 'A ruler sticks out over a desk edge. A teacher holds it firmly and plucks the free end. What would show a link between motion and sound? | The ruler has numbers on both sides | The desk stays still under the ruler | *The ruler hums as it moves back and forth', 'Seeing and hearing the ruler at the same time links vibration to sound.'],
    [2, 'Rice sits on a tight cover over a bowl near a speaker. How can we check whether sound makes the rice move? | *Compare the rice with the speaker on and off | Move the bowl and play music at the same time | Count the rice once before the music starts', 'Change the sound while keeping the bowl and rice in place.']
  ]);
  set('1', 'NGSS.1-LS3-1', 'Comparing young plants and animals with parents', [
    [1, 'A kitten has black ears like its mother. The kitten also has a white nose. Which trait do we know they share? | White noses | *Black ears | Long tails', 'The text says both animals have black ears.'],
    [2, 'A puppy and its father both have curly fur. Only the puppy has a white spot. What does this show? | They look exactly the same | They have no traits in common | *They share some traits but differ too', 'The curls are shared, while the spot is a difference.'],
    [2, 'A young oak has leaves with the same rounded edges as the parent tree. Its leaves are smaller. Which observation shows a difference? | *Leaf size | Shape of leaf edges | Both have leaves', 'The young tree’s leaves are smaller even though their edges look alike.'],
    [2, 'A duckling and its mother have webbed feet. The duckling has yellow fluff and its mother has brown feathers. Which detail shows a likeness? | Their colors | *Their feet | Their sizes', 'Webbed feet are a visible feature shared by both.'],
    [2, 'To see how a young sunflower looks like its parent, what should we compare? | *The shapes of their leaves | The colors of their pots | The days we watered them', 'Leaf shape is a feature of each plant. Pots and watering dates describe the surroundings or care.']
  ]);
  set('2', 'NGSS.2-PS1-1', 'Sorting materials by observable properties', [
    [1, 'We sort fabric scraps by how they feel. Which pair of labels describes texture? | Red and blue | Round and square | *Rough and smooth', 'Texture describes the feel of a surface.'],
    [2, 'Water forms drops on wax paper but soaks into a paper towel. Which property can we use to sort these materials? | *How much water they absorb | How loud they sound | How long they are', 'The towel takes in water while the wax paper resists it.'],
    [2, 'A strip of cloth bends easily. A wooden block holds its shape. Which action would test the same property in a third sample? | Look at its color | Listen to it fall | *Try gently bending it', 'A bending test compares flexibility.'],
    [1, 'A class can see print clearly through one sheet, dimly through another and not at all through a third. How did the class sort them? | By how heavy the sheets are | *By how clearly print shows through | By how wide the sheets are', 'The visibility of the same print differs across the sheets.'],
    [2, 'Clay and a sponge both change shape when squeezed. Only the sponge springs back. Which test separates them into two groups? | *Observe what happens after letting go | Check whether each can be squeezed | Ask which one is more fun', 'Both change under pressure, but their shapes differ after release.']
  ]);
  set('2', 'NGSS.2-LS2-1', 'Fair tests of plant needs', [
    [2, 'To test whether water helps bean plants grow, which pair should we compare? | *Matching plants in equal light, only one watered | Different plants in different rooms, both dry | Matching watered plants, only one in the light', 'Keep the plants and light alike so that water is the only planned difference.'],
    [2, 'Two similar plants get equal water. One is in sunlight and one is in darkness. What is the class testing? | Whether more soil helps | Whether water matters | *Whether light helps growth', 'The amount of light changes while watering stays the same.'],
    [2, 'How could we record how much each plant grows during a week? | *Measure height at the start and end | Count the pots at the end | Draw the watering can', 'Compare the two heights for each plant to find its change in height.'],
    [2, 'A watered plant gained 4 cm. A matching plant with no water gained 0 cm in the same light. What does this result support? | Less water helped the plants grow | *Water helped growth in this test | Both plants grew at the same rate', 'Only the watered plant gained height in this comparison.'],
    [3, 'A watered bean in sunlight grows. A dry bean in the dark does not. Can we tell whether water alone caused the difference? | Yes, only the wet bean grew | Yes, both are bean plants | *No, the light changed too', 'The setup changes two things. Keep the light the same to test the effect of water.']
  ]);

  set('3', 'NGSS.3-LS4-3', 'Habitat needs and survival', [
    [2, 'A frog species lays eggs in still, shallow water. Which habitat best meets that need? | A dry gravel path | A steep, rocky hill | *A shallow, quiet pond | A fast, deep stream', 'The pond offers shallow water with little current.'],
    [2, 'In one meadow, 18 of 20 sun-loving seedlings survived. Under thick trees, 3 of 20 survived. Which conclusion fits these results? | *More seedlings survived in the sunny meadow | All seedlings need shade | The meadow had no living plants | All seedlings survived under trees', 'Compare the 18 survivors in the meadow with the 3 in shade.'],
    [2, 'A bird uses holes in dead trees for nests. A park removes every dead tree and leaves only young trees without holes. What problem is most likely for this bird? | More places to hide nests | Less sunlight in the park | *Fewer places to build a nest | More insects in every tree', 'The lost trees provided the holes the bird needs.'],
    [3, 'Students planted 10 of each of three plant types on a dry slope. After a hot month, 9 of type A, 4 of type B and none of type C remained alive. Which claim best uses all the evidence? | A needs no water because nine plants survived | *A survived best here, B had some success and C had none in this trial | B cannot survive on dry slopes because fewer than half survived | C grows best in ponds because no plants survived here', 'The three counts support a comparison on this slope. They cannot establish how C does in a pond.'],
    [2, 'A fish needs cool water and places to hide. Pool A is cool and bare. Pools B and C have rocks with gaps big enough for the fish to hide. Pool B is warm and pool C is cool. Which prediction uses both needs? | A is best, because open water is cool | B is best, because rocks are enough | A and B are equally ideal because each offers one feature | *C is best, because cool water and hiding places occur together', 'Only pool C provides both the temperature and the cover described.']
  ]);
  set('3', 'NGSS.3-PS2-2', 'Predicting motion from patterns', [
    [1, 'A toy train passes a station at 2, 4, 6 and 8 minutes. How often does it pass? | Every minute | *Every 2 minutes | Every 4 minutes | Every 8 minutes', 'Each pair of neighboring times differs by 2 minutes.'],
    [2, 'A swing reaches its highest point on the left at 3, 7 and 11 seconds. If the pattern continues, when will it next reach that point? | 12 s | 14 s | *15 s | 18 s', 'The left peak returns every 4 seconds. Add 4 to 11.'],
    [2, 'A wheel has one red mark. Every full turn, the mark returns to the top. If it starts at the top, where will it be after three full turns? | At the bottom | On the left | On the right | *At the top', 'Each full turn returns the mark to its starting place.'],
    [2, 'A cart is at 5 cm, 10 cm and 15 cm after 1, 2 and 3 seconds. If it keeps moving in the same way, where will it be after 5 seconds? | *25 cm | 16 cm | 20 cm | 30 cm', 'It gains 5 cm each second. Two more steps add 10 cm to 15 cm.'],
    [3, 'A child says a ball will always bounce 10 cm high. Four measured bounces reached 40, 30, 20 and 10 cm. What is the best reply? | The last height proves every future height | *The heights keep falling. Only one bounce reached 10 cm, so we cannot expect 10 cm every time | The ball must now bounce 40 cm high because that was first | No prediction can ever use earlier bounces', 'The sequence shows a decrease. It gives no repeating 10 cm pattern and does not fix the exact next height.']
  ]);
  set('4', 'NGSS.4-PS3-2', 'Evidence of energy transfer', [
    [2, 'A cool metal spoon sits in warm soup. After a few minutes its handle feels warmer. Which observation is evidence of energy transfer? | The spoon is shiny | The handle is long | *The handle warms over time | The soup is in a bowl', 'The temperature change shows energy moving from the warm soup through the spoon.'],
    [2, 'A small solar panel powers a fan. In bright light the fan spins. When the panel is covered it stops. What do these observations support? | Covering the motor adds energy | The fan supplies light to the panel | The panel works equally well in darkness | *Light delivers energy to the panel', 'The fan runs when light reaches the panel and stops when it is blocked.'],
    [2, 'A bell rings on one side of a room. On the other side a thin sheet vibrates in time with the ringing. Which transfer does this suggest? | *Energy carried by sound | Energy carried by sunlight | Energy carried by a wire | Energy carried by flowing water', 'Vibrations from the ringing bell travel through the air as sound.'],
    [1, 'A battery and bulb are connected by wires. Closing a switch lights the bulb. What carries energy through the wires? | A beam of light | *An electric current | A stream of air | A sound wave', 'Closing the circuit allows current to transfer energy to the bulb.'],
    [3, 'Two identical dark tiles start at 20°C. One is under a lamp and warms to 28°C. The shaded tile warms to 21°C. Which evidence best supports energy transfer from the lamp? | Both tiles started at the same temperature | The lamp was switched on before the second reading | Both tiles warmed so the lamp had no effect | *The lit tile gained 8°C while the shaded tile gained only 1°C', 'The difference in warming provides stronger evidence than the lit tile’s temperature alone.']
  ]);
  set('4', 'NGSS.4-ESS2-1', 'Erosion and weathering evidence', [
    [2, 'Equal rain falls on two matching slopes. Water carries away 30 g of soil from bare ground and 8 g from grass. What did the grass appear to do? | *Reduce soil loss | Increase soil loss | Stop the rain | Remove every rock', 'The grassy slope lost 22 g less soil in the same rain.'],
    [2, 'Which measurement would best compare erosion by two streams over the same hour? | Size of rocks on each bank | Number of trees near each stream | *Mass of sediment moved downstream | Depth of still pools upstream', 'Measuring moved sediment in the same time compares rates of erosion.'],
    [2, 'Students shake stones in a jar of water. The stones develop smoother edges and tiny grains collect at the bottom. Which process does this model? | *Weathering by rubbing and bumping | Formation of new mountains | Plant growth in cracks | Light reflecting off water', 'The stones break into smaller pieces as they collide.'],
    [3, 'A fan blows more sand off a dry, steep pile than a damp, flat pile. Students say steepness alone caused the difference. Which new test would best check that claim? | Use a stronger fan only on the steep pile | Change both the sand type and the pile shape | Keep both piles flat and change only their moisture | *Use the same sand, moisture and wind but different slopes', 'The first test mixed slope and moisture effects. Vary only slope to isolate it.'],
    [2, 'A stream carries away 12 cups of soil in 3 hours. Another carries 10 cups in 2 hours. At those rates, which removes more soil per hour? | The first, at 12 cups per hour | *The second, at 5 cups per hour | The first, at 6 cups per hour | Both remove 4 cups per hour', 'The rates are 12 ÷ 3 = 4 and 10 ÷ 2 = 5 cups per hour.']
  ]);
  set('5', 'NGSS.5-PS1-2', 'Conservation of matter during change', [
    [1, 'A sealed bag of ice weighs 120 g including the bag. What should the same closed bag weigh after the ice melts? | 0 g | 60 g | *120 g | 240 g', 'Melting changes the state of water while the same matter remains inside.'],
    [2, 'A student mixes 15 g of salt with 85 g of water. No material spills or evaporates. How much does the mixture weigh, without its container? | 70 g | 85 g | 95 g | *100 g', 'The dissolved salt still counts toward the total. Add 15 g and 85 g.'],
    [2, 'A closed container and its contents weigh 210 g before and after mixing. A bar graph shows a taller bar after mixing. What correction is needed? | *Use equal bars at 210 g | Double the second bar | Set the first bar to zero | Draw the second bar at 105 g', 'Equal measurements on a common scale should have equal bar heights.'],
    [3, 'A pan of water weighs less after warming uncovered. One student says matter vanished. Which follow-up would best test a different explanation? | Weigh only the empty pan after warming | *Collect the water vapor and compare the combined amounts before and after | Let the water warm longer and ignore anything that escapes | Repeat with a different pan and no starting measurement', 'Water can leave as vapor. Counting the collected water allows a comparison of the whole system.'],
    [2, 'Four groups weigh the same closed bottle before and after a change. Which pair of readings gives the clearest reason to recheck the seal and scale? | *180 g and 145 g | 180 g and 180 g | 180 g and 179 g | 180 g and 181 g', 'A 35 g gap is much larger than the other small differences. A closed system should keep the same total.']
  ]);
  set('5', 'NGSS.5-LS1-1', 'Where plant growth material comes from', [
    [1, 'Which two sources supply most of the material a growing tree adds to its body? | Soil and rocks | Fertilizer and soil | Sunlight and minerals | *Air and water', 'Plants use carbon dioxide from air and water to build new material. Light provides energy.'],
    [2, 'A young tree gains 2 kg while the dry soil in the pot loses only 20 g. What claim does this evidence challenge? | *Soil supplied most of the tree’s new mass | The tree needs water | The tree uses materials from air | The tree can grow in a pot', 'The loss of soil is far smaller than the gain by the tree.'],
    [2, 'A student argues that sunlight supplies most of a tree’s new matter. Which distinction is most useful? | Sunlight supplies matter while air supplies only energy | *Light provides energy, air and water provide most matter | Roots supply all the matter directly from soil | Light and water supply identical growth materials', 'Energy from light helps a plant use materials from air and water to grow.'],
    [3, 'A plant grows in water containing a small amount of minerals, with air and light available but no soil. What does this observation show, and what remains open? | Soil must supply all new plant matter | Air alone explains all the gain since there was no soil | *Soil was unnecessary here, but the shares from air and water are unknown | Minerals alone must explain the gain because they were added', 'A no-soil example challenges the need for soil itself. It cannot assign exact amounts to the remaining sources.'],
    [3, 'Plants with the same water, light and minerals get different amounts of carbon dioxide. The group with more carbon dioxide gains more dry mass. Which interpretation is best supported? | Carbon dioxide replaces any need for water | All kinds of air must work equally well | Light has no role because both groups got light | *Extra carbon dioxide in the air helped the plants gain more dry mass in this test', 'Only carbon dioxide varied. We would need a separate comparison to test how water affects growth.']
  ]);

  set('6–8', 'NGSS.MS-LS2-1', 'Resource availability and populations', [
    [2, 'Two equal-sized plots support 18 and 7 rabbits. The first has four times as much edible grass. Which interpretation is consistent with these data? | More grass always reduces rabbit numbers | *The greater food supply may help support more rabbits | The first plot must contain exactly four times as many rabbits | Grass is the only factor that affects rabbit numbers', 'More rabbits occur where more food is available. Other differences between plots could also matter.'],
    [2, 'An island has 100 nesting cavities. Ninety-eight are occupied, and many birds compete for the remaining two. Which resource appears closest to its limit? | Drinking water | Insect prey | Sunlight | *Nest sites', 'Almost every nesting space is occupied and competition is visible.'],
    [3, 'During a drought both grass cover and deer numbers fell. A survey also recorded more wolves. Which new comparison would help isolate the role of grass availability? | *Compare sites with similar wolf activity and different changes in grass cover | Count wolves only where grass increased | Compare deer counts at sites where both factors changed together | Record grass once after the deer population has recovered', 'Holding wolf activity similar helps distinguish the relationship between grass and deer numbers.'],
    [2, 'Over four years, seed supply in one woodland went from 20 to 40 to 60 to 80 units. Finch counts were 10, 18, 27 and 27. Which pattern fits the records? | Finches doubled each year | Finch counts fell as seed supply rose | *Finch counts rose at first and then leveled off despite more seeds | Seed supply remained constant for the last two years', 'The last increase in seeds corresponds to no change in the recorded finch count.'],
    [3, 'Ponds with few underwater plants support fewer young fish. Plants provide cover, but ponds with more plants also have more insect prey. Which conclusion is justified? | Cover alone accounts for the fish counts | *Cover and prey are both plausible factors, and the data do not separate them | Insect prey has no role because plants are visible | Increasing plant cover will always double the number of fish', 'The two resources vary together. Separate comparisons are needed to distinguish their effects.']
  ]);
  set('6–8', 'NGSS.MS-PS1-2', 'Evidence of chemical change', [
    [2, 'Two clear solutions are mixed. A new insoluble white solid appears. Which observation most strongly suggests a chemical reaction? | The liquids were both clear | The containers were identical | *A solid with different properties appeared | The mixture occupied one container', 'A newly formed solid with different solubility is evidence that a different substance may have formed.'],
    [2, 'A solid melts and then freezes. The recovered solid has the same melting point and density as before. What does the evidence most strongly support? | A reaction that produced two new solids | Conversion of the solid into a different element | *A change of state with no clear evidence of a new substance | Loss of all matter during melting', 'Matching properties after cooling are consistent with the original substance changing state.'],
    [3, 'One student sees bubbles in boiling water. Another sees bubbles when two room-temperature liquids mix. Why are bubbles alone insufficient to identify a chemical reaction? | Every gas must be a different element | Bubbles show the liquid is getting cooler | Only a reaction can produce gas bubbles | *Either vapor or a new gas can form bubbles', 'The appearance of gas has several possible causes. Information about the gas and starting substances would help.'],
    [2, 'A shiny flexible iron strip develops a brittle reddish coating after exposure to damp air. Which evidence most strongly suggests a new substance? | The strip is in the same room | *The coating differs in color and flexibility | The strip still has the same overall shape | The strip was observed on two dates', 'A distinct set of properties in the coating supports formation of a different material.'],
    [3, 'After two powders are mixed, a sample looks uniform. Which result would most strongly support a reaction over simple mixing? | *A separated solid has a new melting point and solubility | The powder has the same total mass as before | The mixture fills a wider container | The particles can no longer be distinguished by eye', 'Properties of an isolated product give stronger evidence of a new substance than appearance or mass alone.']
  ]);
  set('9–12', 'NGSS.HS-ESS3-4', 'Evaluating environmental design solutions', [
    [2, 'A runoff filter must remove at least 80% of sediment and cost at most $500. Which prototype meets both constraints? | 79% for $350 | *82% for $490 | 93% for $550 | 70% for $300', 'The 82% design clears the removal threshold and remains below budget.'],
    [3, 'Two wastewater designs each remove 90% of a pollutant. Design A uses half the electricity, while B produces less solid waste. What is needed before claiming A has the lower total environmental impact? | *Compare consequences of the power use and waste disposal at the same treatment volume | Choose A from electricity alone, since equal removal makes waste irrelevant | Choose B from waste alone, since equal removal makes power irrelevant | Average the percentages of pollutant removal to rank the designs', 'The tradeoff depends on both impacts under comparable operating conditions.'],
    [3, 'A town plants a rain garden. Runoff falls 30% in a year with 40% less rain. Which evaluation would better test the garden’s effectiveness? | Compare annual totals without accounting for rainfall | *Compare similar storms here and at a matched untreated site | Measure only plant height after the dry year | Assume all runoff changes are caused by the garden', 'Matching storm conditions and using an untreated comparison help separate the design effect from weather.'],
    [2, 'A light shield reduces upward light by 85% but leaves the walkway dimmer than the design requires. Which revision directly addresses both goals? | Remove the shield and increase upward light | Keep the shield and switch off the walkway lights | *Redirect more light downward and retest both light levels | Change the pole color without altering the beam', 'Aiming light toward the walkway targets the failed criterion while retaining the shielding goal.'],
    [3, 'A factory filter cuts waste from 8 g to 5 g per unit. Production rises from 1,000 to 1,800 units per day. Which assessment addresses a goal of reducing total daily waste? | The goal was met because waste per unit fell by 3 g | The goal was met because the factory made more units | Total waste stayed unchanged because efficiency improved | *Total waste rose from 8 kg to 9 kg despite improved efficiency', 'Multiply the rate by production. Daily totals are 8,000 g and 9,000 g, so the total impact rose.']
  ]);
  set('9–12', 'NGSS.HS-LS4-3', 'Trait frequency and natural selection', [
    [2, 'A random survey finds a heritable shell pattern in 40 of 200 snails. Years later it appears in 90 of 300. How did its frequency change? | It rose from 40% to 90% | It fell from 50% to 30% | It remained at 20% | *It rose from 20% to 30%', 'Compute the fraction of each sample with the trait. The increase is 10 percentage points.'],
    [2, 'In a stable habitat, plants with an inherited seed shape average 12 surviving offspring. Other plants average 8. What trend is most likely over many generations if this difference persists? | The shape disappears because it is inherited | The shape stays equally common regardless of offspring numbers | *The shape tends to become more frequent | Every plant changes its own seed shape immediately', 'Greater reproductive success tends to increase the representation of an inherited trait.'],
    [3, 'A moth color rises from 30% to 50% of a population. Which additional evidence most strengthens a natural selection explanation? | A different species shows the same color in another habitat | *Moths pass the color on and leave more offspring here | Twice as many moths were observed in the second survey | Individual moths change color after a meal', 'An inherited difference linked to reproductive success provides a mechanism for change across generations.'],
    [3, 'After a drought, 18 of 30 deep-rooted plants and 36 of 120 shallow-rooted plants survive. Root depth is heritable. Which interpretation best uses these data? | Shallow roots had the advantage because 36 survivors exceed 18 | Neither trait shows a survival difference because both groups lost plants | Every deep-rooted plant will pass on its trait because 18 survived | *Deep-rooted plants survived at twice the rate, a potential advantage if they reproduce', 'Survival was 60% versus 30%. Comparing rates adjusts for the different starting group sizes.'],
    [3, 'An inherited beak shape helps birds open hard seeds. In wet years soft seeds dominate and both shapes have equal breeding success. Which prediction follows? | *The advantage may weaken in wet years because the food supply changes | The shape must increase every year because it once helped | Birds without the trait will acquire it by eating hard seeds | Equal breeding success forces the two shapes to become equally common', 'An advantage depends on the environment. Equal reproductive success alone would not drive the two frequencies toward equality.']
  ]);

  /* ============================================================================
     K–5 Illustrative Math–Aligned Unit Checkpoints (160 items · 32 units)
     + Pure-Vector Inline SVG Visual Math Models (6 canonical model types)
     + 6 PPS Multilingual Math Stems (en, es, fr, pt, ar RTL, so)
     + Grades 6–12 Classify-Style Assessment Sets (120 items · 30 sets)
     Total verified bank: 290 core + 160 IM K–5 + 120 Classify 6–12 = 570 items.
     Note: Core `items` array preserves indices 0..289 untouched for backwards
     compatibility; expanded collections live on named properties of `items`.
     ============================================================================ */

  var IM_STEM_LANGUAGES = [
    'en', 'es', 'fr', 'pt', 'ar', 'so',
    'vi', 'zh', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps',
    'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'
  ];
  var IM_LANG_META = {
    en: { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', directions: 'Use the visual model to help you solve each problem. Choose the best answer.' },
    es: { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', directions: 'Usa el modelo visual para ayudarte a resolver cada problema. Elige la mejor respuesta.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', directions: 'Utilise le modèle visuel pour résoudre chaque problème. Choisis la meilleure réponse.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr', directions: 'Use o modelo visual para ajudar a resolver cada problema. Escolha a melhor resposta.' },
    ar: { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', directions: 'استخدم النموذج البصري لمساعدتك في حل كل مسألة. اختر الإجابة الصحيحة.' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', directions: 'Adeegso qaabka muuqaalka si aad u xalliso su’aal kasta. Dooro jawaabta saxda ah.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr', directions: 'Dùng mô hình trực quan để giúp em giải từng bài toán. Chọn đáp án đúng nhất.' },
    zh: { code: 'zh', name: 'Chinese', nativeName: '简体中文', dir: 'ltr', directions: '请借助图示模型解答每道数学题，并选择最佳答案。' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Kreyòl ayisyen', dir: 'ltr', directions: 'Sèvi ak modèl vizyèl la pou ede w rezoud chak pwoblèm. Chwazi pi bon repons lan.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', directions: 'Tumia mfano wa picha kukusaidia kutatua kila swali. Chagua jibu sahihi zaidi.' },
    fa: { code: 'fa', name: 'Dari / Farsi', nativeName: 'دری / فارسی', dir: 'rtl', directions: 'از مدل تصویری برای حل هر مسئله استفاده کنید و بهترین پاسخ را انتخاب کنید.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Lingála', dir: 'ltr', directions: 'Salelá elilingi ya ndakisa mpo na kosala motuna moko na moko. Poná eyano ya malamu.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', directions: 'Koresha ishusho y’icyitegererezo kugira ngo usubize buri kibazo. Hitamo igisubizo cyiza.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', directions: 'Koresha igicapo c’akarorero kugira ngo utore ikibazo cose. Hitamwo inyishu nziza.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: 'پښتو', dir: 'rtl', directions: 'د هرې پوښتنې د حل لپاره له انځوریزې بېلګې کار واخلئ او غوره ځواب وټاکئ.' },
    uk: { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', dir: 'ltr', directions: 'Використовуй візуальну модель для розв’язання кожної задачі. Обери найкращу відповідь.' },
    ru: { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr', directions: 'Используй визуальную модель для решения каждой задачи. Выбери лучший ответ.' },
    hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', directions: 'प्रत्येक प्रश्न हल करने के लिए चित्र मॉडल की सहायता लें और सबसे सही उत्तर चुनें।' },
    bn: { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr', directions: 'প্রতিটি সমস্যা সমাধানে ছবির মডেল ব্যবহার করো এবং সেরা উত্তরটি বেছে নাও।' },
    ur: { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', directions: 'ہر سوال حل کرنے کے لیے تصویری ماڈل کی مدد لیں اور درست جواب منتخب کریں۔' },
    ne: { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr', directions: 'प्रत्येक प्रश्न हल गर्न चित्र नमुनाको सहयोग लिनुहोस् र सबैभन्दा सही उत्तर छान्नुहोस्।' },
    ko: { code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr', directions: '시각 모델을 활용해 각 문제를 풀고 가장 알맞은 답을 고르세요.' },
    tl: { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog', dir: 'ltr', directions: 'Gamitin ang larawang modelo upang lutasin ang bawat tanong. Piliin ang pinakatamang sagot.' }
  };

  var IM_STEM_PACKS = {
    count_model: {
      en: 'Look closely at the picture and count how many in all.',
      es: 'Mira con atención el dibujo y cuenta cuántos hay en total.',
      fr: 'Observe bien le dessin et compte combien il y en a en tout.',
      pt: 'Olhe com atenção para o desenho e conte quantos há no total.',
      ar: 'انظر جيدًا إلى الرسم وعدّ كم يوجد في المجموع.',
      so: 'Si taxaddar leh u eeg sawirka oo tiri inta ay yihiin wadarta.'
    },
    ten_frame: {
      en: 'Count the dots on the ten-frame. Use rows of 5 and 10 to help you.',
      es: 'Cuenta los puntos en el marco de diez. Usa filas de 5 y 10 para ayudarte.',
      fr: 'Compte les points dans la boîte de dix. Utilise des rangées de 5 et 10 pour t’aider.',
      pt: 'Conte os pontos no quadro de dez. Use linhas de 5 e 10 para ajudar.',
      ar: 'عدّ النقاط في إطار العشرة. استخدم صفوف 5 و10 لمساعدتك.',
      so: 'Tiri dhibcaha ku jira qaabka tobanka. Adeegso safafka 5 iyo 10.'
    },
    shapes_sort: {
      en: 'Look at the sides and corners of each flat shape to compare them.',
      es: 'Observa los lados y las esquinas de cada figura plana para compararlas.',
      fr: 'Observe les côtés et les sommets de chaque figure plane pour les comparer.',
      pt: 'Observe os lados e os cantos de cada figura plana para compará-las.',
      ar: 'انظر إلى أضلاع وزوايا كل شكل مستوٍ للمقارنة بينها.',
      so: 'Eeg dhinacyada iyo geesaha qaab kasta oo fidsan si aad u barbardhigto.'
    },
    add_sub_10: {
      en: 'Use the ten-frame or bar model to add or take away within 10.',
      es: 'Usa el marco de diez o el diagrama de cinta para sumar o restar hasta 10.',
      fr: 'Utilise la boîte de dix ou le schéma en bande pour additionner ou soustraire jusqu’à 10.',
      pt: 'Use o quadro de dez ou o diagrama de fita para somar ou subtrair até 10.',
      ar: 'استخدم إطار العشرة أو مخطط الشريط للجمع أو الطرح حتى 10.',
      so: 'Adeegso qaabka tobanka ama jaantuska cajaladda si aad u isku darto ama u kala jarto ilaa 10.'
    },
    make_ten: {
      en: 'Find the missing part that makes 10 on the ten-frame.',
      es: 'Encuentra la parte que falta para formar 10 en el marco de diez.',
      fr: 'Trouve la partie manquante pour faire 10 dans la boîte de dix.',
      pt: 'Encontre a parte que falta para formar 10 no quadro de dez.',
      ar: 'أوجد الجزء الناقص لتكوين 10 في إطار العشرة.',
      so: 'Raadi qaybta maqan ee ka dhigaysa 10 qaabka tobanka.'
    },
    add_sub_20: {
      en: 'Make a ten or use the number line to solve within 20.',
      es: 'Forma una decena o usa la recta numérica para resolver hasta 20.',
      fr: 'Fais une dizaine ou utilise la droite numérique pour résoudre jusqu’à 20.',
      pt: 'Forme uma dezena ou use a reta numérica para resolver até 20.',
      ar: 'كوّن عشرة أو استخدم خط الأعداد للحل حتى 20.',
      so: 'Samee toban ama adeegso xariiqda tirada si aad u xalliso ilaa 20.'
    },
    place_value: {
      en: 'Count the groups of ten and the extra ones to find the number.',
      es: 'Cuenta los grupos de diez y las unidades sueltas para hallar el número.',
      fr: 'Compte les groupes de dix et les unités restantes pour trouver le nombre.',
      pt: 'Conte os grupos de dez e as unidades soltas para encontrar o número.',
      ar: 'عدّ مجموعات العشرات والآحاد الإضافية لإيجاد العدد.',
      so: 'Tiri kooxaha tobanka ah iyo hal-halka dheeraadka ah si aad u hesho tirada.'
    },
    add_sub_100: {
      en: 'Use jumps of tens and ones on the number line or tape diagram to solve within 100.',
      es: 'Usa saltos de decenas y unidades en la recta numérica o el diagrama de cinta hasta 100.',
      fr: 'Utilise des sauts de dizaines et d’unités sur la droite numérique ou le schéma en bande jusqu’à 100.',
      pt: 'Use saltos de dezenas e unidades na reta numérica ou no diagrama de fita até 100.',
      ar: 'استخدم قفزات العشرات والآحاد على خط الأعداد أو مخطط الشريط للحل حتى 100.',
      so: 'Adeegso booddooyinka tobanleyda iyo hal-halka ee xariiqda tirada ilaa 100.'
    },
    measure_len: {
      en: 'Read the ruler or number line carefully to compare or find lengths.',
      es: 'Lee la regla o la recta numérica con cuidado para comparar o hallar longitudes.',
      fr: 'Lis attentivement la règle ou la droite numérique pour comparer ou trouver les longueurs.',
      pt: 'Leia a régua ou a reta numérica com atenção para comparar ou encontrar comprimentos.',
      ar: 'اقرأ المسطرة أو خط الأعداد بعناية لمقارنة الأطوال أو إيجادها.',
      so: 'Si taxaddar leh u akhri mastaradda ama xariiqda tirada si aad u hesho dhererka.'
    },
    arrays_groups: {
      en: 'Count the equal rows and columns in the array to find the total.',
      es: 'Cuenta las filas y columnas iguales en la matriz para hallar el total.',
      fr: 'Compte les rangées et colonnes égales dans la grille pour trouver le total.',
      pt: 'Conte as linhas e colunas iguais na matriz para encontrar o total.',
      ar: 'عدّ الصفوف والأعمدة المتساوية في المصفوفة لإيجاد المجموع.',
      so: 'Tiri safafka iyo tiirarka isle’eg ee shaxda si aad u hesho wadarta.'
    },
    money_word: {
      en: 'Use the tape diagram or number line to find the total amount or missing part.',
      es: 'Usa el diagrama de cinta o la recta numérica para hallar el total o la parte faltante.',
      fr: 'Utilise le schéma en bande ou la droite numérique pour trouver le total ou la partie manquante.',
      pt: 'Use o diagrama de fita ou a reta numérica para encontrar o total ou a parte faltante.',
      ar: 'استخدم مخطط الشريط أو خط الأعداد لإيجاد المجموع أو الجزء الناقص.',
      so: 'Adeegso jaantuska cajaladda ama xariiqda tirada si aad u hesho wadarta ama qaybta maqan.'
    },
    mult_div: {
      en: 'Use the equal-groups array or tape diagram to connect multiplication and division.',
      es: 'Usa la matriz de grupos iguales o el diagrama de cinta para conectar multiplicación y división.',
      fr: 'Utilise la grille de groupes égaux ou le schéma en bande pour relier multiplication et division.',
      pt: 'Use a matriz de grupos iguais ou o diagrama de fita para ligar multiplicação e divisão.',
      ar: 'استخدم مصفوفة المجموعات المتساوية أو مخطط الشريط للربط بين الضرب والقسمة.',
      so: 'Adeegso shaxda kooxaha isle’eg ama jaantuska cajaladda si aad isugu xirto isku-dhufashada iyo qaybinta.'
    },
    area_perim: {
      en: 'Use the side lengths and area model to find the area or perimeter.',
      es: 'Usa las longitudes de los lados y el modelo de área para hallar el área o el perímetro.',
      fr: 'Utilise les longueurs des côtés et le modèle d’aire pour trouver l’aire ou le périmètre.',
      pt: 'Use os comprimentos dos lados e o modelo de área para encontrar a área ou o perímetro.',
      ar: 'استخدم أطوال الأضلاع ونموذج المساحة لإيجاد المساحة أو المحيط.',
      so: 'Adeegso dhererka dhinacyada iyo qaabka bedka si aad u hesho bedka ama wareegga.'
    },
    fractions_model: {
      en: 'Count how many equal parts make one whole and how many parts are shaded or marked.',
      es: 'Cuenta cuántas partes iguales forman un entero y cuántas partes están sombreadas o marcadas.',
      fr: 'Compte combien de parts égales forment un tout et combien sont coloriées ou marquées.',
      pt: 'Conte quantas partes iguais formam um inteiro e quantas partes estão sombreadas ou marcadas.',
      ar: 'عدّ عدد الأجزاء المتساوية في الكل وعدد الأجزاء المظللة أو المحددة.',
      so: 'Tiri inta qaybood ee isle’eg ee ka kooban hal dhan iyo inta la hadheeyay.'
    },
    equiv_frac: {
      en: 'Compare the two aligned fraction strips or number lines of the same whole.',
      es: 'Compara las dos tiras de fracciones o rectas numéricas alineadas del mismo entero.',
      fr: 'Compare les deux bandes de fractions ou droites numériques alignées du même tout.',
      pt: 'Compare as duas tiras de frações ou retas numéricas alinhadas do mesmo inteiro.',
      ar: 'قارن بين شريطي الكسور أو خطي الأعداد المتطابقين لنفس الكل.',
      so: 'Barbardhig labada xariiq ee jajabka ah ee isku dhererka ah.'
    },
    frac_ops: {
      en: 'Use the fraction strip, area model, or number line to combine or compare the fractions.',
      es: 'Usa la tira de fracciones, el modelo de área o la recta numérica para combinar o comparar fracciones.',
      fr: 'Utilise la bande de fractions, le modèle d’aire ou la droite numérique pour combiner ou comparer les fractions.',
      pt: 'Use a tira de frações, o modelo de área ou a reta numérica para combinar ou comparar frações.',
      ar: 'استخدم شريط الكسور أو نموذج المساحة أو خط الأعداد لجمع الكسور أو مقارنتها.',
      so: 'Adeegso xariiqda jajabka ama qaabka bedka si aad isugu darto ama u barbardhigto jajabyada.'
    },
    multi_digit: {
      en: 'Find each partial product in the area model and add them together.',
      es: 'Halla cada producto parcial en el modelo de área y súmalos.',
      fr: 'Trouve chaque produit partiel dans le modèle d’aire puis additionne-les.',
      pt: 'Encontre cada produto parcial no modelo de área e some-os.',
      ar: 'أوجد كل ناتج ضرب جزئي في نموذج المساحة ثم اجمعها معًا.',
      so: 'Hel natiijo kasta oo qayb ah qaabka bedka dabadeedna isku dar.'
    },
    angles_measure: {
      en: 'Use the angle diagram to add or subtract the angle measures.',
      es: 'Usa el diagrama de ángulos para sumar o restar las medidas de los ángulos.',
      fr: 'Utilise le schéma des angles pour additionner ou soustraire les mesures d’angles.',
      pt: 'Use o diagrama de ângulos para somar ou subtrair as medidas dos ângulos.',
      ar: 'استخدم مخطط الزوايا لجمع قياسات الزوايا أو طرحها.',
      so: 'Adeegso jaantuska xagasha si aad u isku darto ama u kala jarto cabbirka xaglaha.'
    },
    volume_prism: {
      en: 'Multiply the area of one layer by the number of layers to find the volume.',
      es: 'Multiplica el área de una capa por el número de capas para hallar el volumen.',
      fr: 'Multiplie l’aire d’une couche par le nombre de couches pour trouver le volume.',
      pt: 'Multiplique a área de uma camada pelo número de camadas para encontrar o volume.',
      ar: 'اضرب مساحة طبقة واحدة في عدد الطبقات لإيجاد الحجم.',
      so: 'Isku dhufo bedka hal lakab iyo tirada lakabyada si aad u hesho mugga.'
    },
    decimal_grid: {
      en: 'Use the 100-square decimal grid or number line to read and compare tenths and hundredths.',
      es: 'Usa la cuadrícula decimal de 100 cuadros o la recta numérica para leer décimos y centésimos.',
      fr: 'Utilise la grille décimale de 100 carrés ou la droite numérique pour lire les dixièmes et centièmes.',
      pt: 'Use a grade decimal de 100 quadrados ou a reta numérica para ler décimos e centésimos.',
      ar: 'استخدم شبكة الكسور العشرية المكونة من 100 مربع أو خط الأعداد لقراءة الأعشار والأجزاء من مئة.',
      so: 'Adeegso shaxda tobanlaha ee 100-ka laba-jibbaaran si aad u akhrido tobanleyda iyo boqolleyda.'
    },
    area_surface: {
      en: 'Decompose polygons or 3D nets into rectangles and triangles to find total area or surface area.',
      es: 'Descompón polígonos o redes 3D en rectángulos y triángulos para hallar el área o el área superficial.',
      fr: 'Décompose les polygones ou patrons 3D en rectangles et triangles pour trouver l’aire ou l’aire totale.',
      pt: 'Decomponha polígonos ou planificações 3D em retângulos e triângulos para achar a área total.',
      ar: 'قسّم المضلعات أو الشبكات ثلاثية الأبعاد إلى مستطيلات ومثلثات لإيجاد المساحة أو مساحة السطح.',
      so: 'U kala qaybi shaxannada iyo shabakadaha 3D afar-geesoodyo iyo saddexagallo si aad u hesho bedka.'
    },
    ratios_rates: {
      en: 'Use the ratio tape diagram or equal parts to find equivalent ratios and unit rates.',
      es: 'Usa el diagrama de cinta de razones o partes iguales para hallar razones equivalentes y tasas unitarias.',
      fr: 'Utilise le schéma en bande de rapports ou les parts égales pour trouver les rapports équivalents et taux unitaires.',
      pt: 'Use o diagrama de fita de razões ou partes iguais para encontrar razões equivalentes e taxas unitárias.',
      ar: 'استخدم مخطط شريط النسب أو الأجزاء المتساوية لإيجاد النسب المكافئة ومعدلات الوحدة.',
      so: 'Adeegso jaantuska cajaladda saamiga si aad u hesho saamiyo u dhigma iyo heerka halbeegga.'
    },
    div_fractions: {
      en: 'Use the fraction strip or area model to find how many groups of the divisor fit in the dividend.',
      es: 'Usa la tira de fracciones o el modelo de área para ver cuántos grupos del divisor caben en el dividendo.',
      fr: 'Utilise la bande de fractions ou le modèle d’aire pour compter combien de groupes du diviseur entrent dans le dividende.',
      pt: 'Use a tira de frações ou o modelo de área para saber quantos grupos do divisor cabem no dividendo.',
      ar: 'استخدم شريط الكسور أو نموذج المساحة لمعرفة كم مجموعة من المقسوم عليه تكوّن المقسوم.',
      so: 'Adeegso xariiqda jajabka ama qaabka bedka si aad u ogaato inta kooxood ee ku jirta qaybsamaha.'
    },
    expr_eq: {
      en: 'Use the tape diagram or area model to simplify expressions and solve equations or inequalities.',
      es: 'Usa el diagrama de cinta o el modelo de área para simplificar expresiones y resolver ecuaciones o desigualdades.',
      fr: 'Utilise le schéma en bande ou le modèle d’aire pour simplifier les expressions et résoudre les équations.',
      pt: 'Use o diagrama de fita ou o modelo de área para simplificar expressões e resolver equações ou inequações.',
      ar: 'استخدم مخطط الشريط أو نموذج المساحة لتبسيط العبارات وحل المعادلات والمتباينات.',
      so: 'Adeegso jaantuska cajaladda ama qaabka bedka si aad u fududeyso tibaaxaha oo aad u xalliso isla’egyada.'
    },
    coord_plane: {
      en: 'Use the four-quadrant coordinate grid and number line to locate points, reflections, and distances.',
      es: 'Usa el plano de coordenadas de cuatro cuadrantes y la recta numérica para ubicar puntos y distancias.',
      fr: 'Utilise le repère à quatre quadrants et la droite numérique pour situer les points et les distances.',
      pt: 'Use o plano cartesiano de quatro quadrantes e a reta numérica para localizar pontos e distâncias.',
      ar: 'استخدم المستوى الإحداثي ذي الأرباع الأربعة وخط الأعداد لتحديد النقاط والانعكاسات والمسافات.',
      so: 'Adeegso shaxda isku-duwayaasha afarta qaybood si aad u hesho dhibcaha iyo fogaanta.'
    },
    data_dist: {
      en: 'Read the box plot or number line to find the median, interquartile range, mean, and spread.',
      es: 'Lee el diagrama de caja o la recta numérica para hallar la mediana, el rango intercuartil y la media.',
      fr: 'Lis la boîte à moustaches ou la droite numérique pour trouver la médiane, l’écart interquartile et la moyenne.',
      pt: 'Leia o gráfico de caixa ou a reta numérica para achar a mediana, o intervalo interquartil e a média.',
      ar: 'اقرأ مخطط الصندوق أو خط الأعداد لإيجاد الوسيط والمدى الربيعي والمتوسط الحسابي.',
      so: 'Akhri jaantuska sanduuqa ama xariiqda tirada si aad u hesho dhexdhexaadka iyo celceliska.'
    },
    scale_draw: {
      en: 'Compare corresponding sides of the original and scaled figures to apply the scale factor.',
      es: 'Compara los lados correspondientes de las figuras original y a escala para aplicar el factor de escala.',
      fr: 'Compare les côtés correspondants des figures originale et à l’échelle pour appliquer le facteur d’échelle.',
      pt: 'Compare os lados correspondentes das figuras original e em escala para aplicar o fator de escala.',
      ar: 'قارن بين الأضلاع المتناظرة في الشكل الأصلي والمكبّر أو المصغّر لتطبيق معامل المقياس.',
      so: 'Barbardhig dhinacyada isku beegan ee labada qaab si aad u adeegsato cabbirka kororka.'
    },
    prop_rel: {
      en: 'Check the constant ratio y/x on the coordinate graph or tape diagram to model proportional change.',
      es: 'Verifica la razón constante y/x en la gráfica o diagrama de cinta para modelar relaciones proporcionales.',
      fr: 'Vérifie le rapport constant y/x sur le graphique ou le schéma en bande pour modéliser la proportionnalité.',
      pt: 'Verifique a razão constante y/x no gráfico ou diagrama de fita para modelar relações proporcionais.',
      ar: 'تحقق من النسبة الثابتة y/x على الرسم البياني أو مخطط الشريط لتمثيل العلاقات التناسبية.',
      so: 'Hubi saamiga joogtada ah y/x ee garaafka si aad u xalliso xiriirka saamiga leh.'
    },
    circles_area: {
      en: 'Identify the radius or diameter in the circle diagram to compute circumference or area.',
      es: 'Identifica el radio o el diámetro en el diagrama del círculo para calcular la circunferencia o el área.',
      fr: 'Identifie le rayon ou le diamètre sur le schéma du cercle pour calculer la circonférence ou l’aire.',
      pt: 'Identifique o raio ou o diâmetro no diagrama do círculo para calcular a circunferência ou a área.',
      ar: 'حدد نصف القطر أو القطر في رسم الدائرة لحساب المحيط أو المساحة.',
      so: 'Aqoonso gacanka ama dhexroorka goobada si aad u xisaabiso wareegga ama bedka.'
    },
    signed_arith: {
      en: 'Use the signed number line or tape diagram to add, subtract, multiply, or divide rational numbers.',
      es: 'Usa la recta numérica con signos o el diagrama de cinta para operar con números racionales.',
      fr: 'Utilise la droite numérique orientée ou le schéma en bande pour calculer avec les nombres rationnels.',
      pt: 'Use a reta numérica com sinais ou o diagrama de fita para operar com números racionais.',
      ar: 'استخدم خط الأعداد للأعداد النسبية أو مخطط الشريط للجمع والطرح والضرب والقسمة.',
      so: 'Adeegso xariiqda tirada taban iyo togan si aad u xisaabiso tirooyinka maangalka ah.'
    },
    prob_sample: {
      en: 'Count favorable and total equally likely outcomes in the model to calculate probability.',
      es: 'Cuenta los resultados favorables y totales igualmente probables en el modelo para hallar la probabilidad.',
      fr: 'Compte les issues favorables et le total des issues équiprobables dans le modèle pour calculer la probabilité.',
      pt: 'Conte os resultados favoráveis e o total de resultados igualmente prováveis para calcular a probabilidade.',
      ar: 'عدّ النواتج المفضلة وإجمالي النواتج المتساوية الاحتمال في النموذج لحساب الاحتمال.',
      so: 'Tiri natiijooyinka la rabo iyo wadarta natiijooyinka suurtagalka ah si aad u hesho suurtogalnimada.'
    },
    rigid_trans: {
      en: 'Track how coordinates move under translations, reflections, and rotations on the grid.',
      es: 'Sigue cómo cambian las coordenadas con traslaciones, reflexiones y rotaciones en la cuadrícula.',
      fr: 'Suis le déplacement des coordonnées lors des translations, réflexions et rotations sur la grille.',
      pt: 'Acompanhe como as coordenadas mudam em translações, reflexões e rotações na grade.',
      ar: 'تتبّع تغيّر الإحداثيات عند الانسحاب والانعكاس والدوران على الشبكة الإحداثية.',
      so: 'La soco sida isku-duwayaashu u beddelmaan marka la wareejiyo ama la rogo qaabka.'
    },
    linear_slope: {
      en: 'Use the slope triangle and coordinate intercepts to write linear equations and solve systems.',
      es: 'Usa el triángulo de pendiente y los interceptos para escribir ecuaciones lineales y resolver sistemas.',
      fr: 'Utilise le triangle de pente et les intersections pour écrire des équations linéaires et résoudre des systèmes.',
      pt: 'Use o triângulo de inclinação e os interceptos para escrever equações lineares e resolver sistemas.',
      ar: 'استخدم مثلث الميل والتقاطعات على الشبكة لكتابة المعادلات الخطية وحل أنظمة المعادلات.',
      so: 'Adeegso saddexagalka janjeerka iyo baraha isgoyska si aad u xalliso isla’egyada toosan.'
    },
    func_vol: {
      en: 'Check input-output pairs on the grid or apply cylinder, cone, and sphere volume formulas.',
      es: 'Revisa los pares de entrada y salida en la cuadrícula o aplica las fórmulas de volumen de cuerpos redondos.',
      fr: 'Vérifie les couples entrée-sortie sur la grille ou applique les formules de volume du cylindre, du cône et de la sphère.',
      pt: 'Verifique os pares entrada-saída na grade ou aplique as fórmulas de volume de cilindros, cones e esferas.',
      ar: 'تحقق من أزواج المدخلات والمخرجات أو طبّق قوانين حجم الأسطوانة والمخروط والكرة.',
      so: 'Hubi lammaanaha gelinta iyo soo-saarka ama adeegso qaacidooyinka mugga dhululubada, koonka, iyo kubbadda.'
    },
    pythag_assoc: {
      en: 'Apply a² + b² = c² to the right triangle or read the trend line on the scatter plot.',
      es: 'Aplica a² + b² = c² al triángulo rectángulo o lee la línea de tendencia en el diagrama de dispersión.',
      fr: 'Applique a² + b² = c² au triangle rectangle ou lis la droite de tendance sur le nuage de points.',
      pt: 'Aplique a² + b² = c² ao triângulo retângulo ou leia a linha de tendência no gráfico de dispersão.',
      ar: 'طبّق نظرية فيثاغورس a² + b² = c² على المثلث القائم أو اقرأ خط الاتجاه في مخطط الانتشار.',
      so: 'Ku dabaq a² + b² = c² saddexagalka xagasha qumman ama akhri xariiqda isbeddelka ee jaantuska.'
    }
  };

  var IM_STEM_GROUP_MAP = {
    count_model: 'count', ten_frame: 'count', shapes_sort: 'geom',
    add_sub_10: 'ops', make_ten: 'ops', add_sub_20: 'ops', add_sub_100: 'ops', signed_arith: 'ops',
    place_value: 'measure', measure_len: 'measure', money_word: 'measure',
    arrays_groups: 'mult', mult_div: 'mult', multi_digit: 'mult',
    area_perim: 'geom', angles_measure: 'geom', volume_prism: 'geom', area_surface: 'geom',
    scale_draw: 'geom', circles_area: 'geom', rigid_trans: 'geom', pythag_assoc: 'geom',
    fractions_model: 'frac', equiv_frac: 'frac', frac_ops: 'frac', div_fractions: 'frac',
    decimal_grid: 'ratio', ratios_rates: 'ratio', prop_rel: 'ratio',
    expr_eq: 'alg', coord_plane: 'alg', linear_slope: 'alg', func_vol: 'alg',
    data_dist: 'data', prob_sample: 'data'
  };
  var IM_STEM_GROUP_PACKS = {
    count: {
      vi: 'Quan sát kỹ hình vẽ hoặc khung mười ô và đếm xem có tất cả bao nhiêu.',
      zh: '仔细看图或十格框，数一数一共有多少个。',
      ht: 'Gade desen an oswa kad dis la ak atansyon epi konte konbyen ki genyen antou.',
      sw: 'Angalia picha au fremu ya kumi kwa makini kisha uhesabu jumla yote.',
      fa: 'با دقت به تصویر یا جدول ده تایی نگاه کنید و بشمارید در مجموع چند تا است.',
      ln: 'Talá elilingi to etanda ya zomi malamu mpe tángá boni ezali nyonso.',
      rw: 'Reba neza ishusho cyangwa agasanduku ka cumi maze ubare umubare wose.',
      rn: 'Raba neza igicapo canke agasandugu k’icumi hanyuma uharure vyose hamwe.',
      ps: 'انځور یا د لسو چوکاټ ته په ځیر وګورئ او وشمېرئ چې ټول څومره دي.',
      uk: 'Уважно розглянь малюнок або десяткову рамку та порахуй, скільки всього.',
      ru: 'Внимательно посмотри на рисунок или рамку десятка и посчитай, сколько всего.',
      hi: 'चित्र या दस-फ़्रेम को ध्यान से देखें और गिनें कि कुल कितने हैं।',
      bn: 'ছবিটি বা দশ-ফ্রেমটি মন দিয়ে দেখো এবং মোট কতটি আছে গোনো।',
      ur: 'تصویر یا دس کے فریم کو غور سے دیکھیں اور گنیں کہ کل کتنے ہیں۔',
      ne: 'चित्र वा दस-फ्रेम ध्यान दिएर हेर्नुहोस् र जम्मा कति छन् गन्नुहोस्।',
      ko: '그림이나 10칸 틀을 자세히 보고 모두 몇 개인지 세어 보세요.',
      tl: 'Tingnang mabuti ang larawan o ten-frame at bilangin kung ilan lahat.'
    },
    ops: {
      vi: 'Dùng khung mười ô, tia số hoặc sơ đồ băng để cộng hoặc trừ chính xác.',
      zh: '利用十格框、数轴或条形图来进行加法或减法运算。',
      ht: 'Sèvi ak kad dis la, liy nimewo a oswa dyagram riban an pou ajoute oswa soustrè.',
      sw: 'Tumia fremu ya kumi, mstari wa namba au mchoro wa utepe kujumlisha au kutoa.',
      fa: 'از جدول ده تایی، خط اعداد یا نمودار نواری برای جمع یا تفریق استفاده کنید.',
      ln: 'Salelá etanda ya zomi, molɔngɔ ya mituya to elilingi mpo na kobakisa to kolongola.',
      rw: 'Koresha agasanduku ka cumi, umurongo w’imibare cyangwa igishushanyo mu guteranya no gukuramo.',
      rn: 'Koresha agasandugu k’icumi canke umurongo w’ibiharuro mu guteranya no gukuramwo.',
      ps: 'د جمع او تفریق لپاره د لسو چوکاټ، د شمېرو کرښه یا پټۍ ډیاګرام وکاروئ.',
      uk: 'Використай десяткову рамку, числову пряму або стрічкову діаграму для додавання чи віднімання.',
      ru: 'Используй рамку десятка, числовую прямую или ленточную схему для сложения и вычитания.',
      hi: 'जोड़ने या घटाने के लिए दस-फ़्रेम, संख्या रेखा या टेप आरेख का उपयोग करें।',
      bn: 'যোগ বা বিয়োগ করতে দশ-ফ্রেম, সংখ্যারেখা বা টেপ ডায়াগ্রাম ব্যবহার করো।',
      ur: 'جمع یا تفریق کے لیے دس کا فریم، نمبر لائن یا ٹیپ ڈایاگرام استعمال کریں۔',
      ne: 'जोड्न वा घटाउन दस-फ्रेम, सङ्ख्या रेखा वा टेप चित्र प्रयोग गर्नुहोस्।',
      ko: '10칸 틀, 수직선 또는 띠 모델을 사용해 덧셈이나 뺄셈을 풀어 보세요.',
      tl: 'Gamitin ang ten-frame, number line, o tape diagram upang magdagdag o magbawas.'
    },
    measure: {
      vi: 'Đếm nhóm chục và đơn vị, hoặc đọc thước kẻ và tia số để tìm giá trị.',
      zh: '数出十位和个位，或仔细读出尺子和数轴上的长度与数值。',
      ht: 'Konte gwoup dizèn ak inite yo, oswa li règ la ak liy nimewo a avèk atansyon.',
      sw: 'Hesabu makumi na mamoja, au soma rula na mstari wa namba kwa makini.',
      fa: 'گروه‌های دهگان و یکان را بشمارید یا خط‌کش و خط اعداد را با دقت بخوانید.',
      ln: 'Tángá zomi-zomi na mɔkɔ-mɔkɔ, to tángá mɛtɛlɛ na molɔngɔ ya mituya malamu.',
      rw: 'Bara ibinyacumi n’ibinyabumwe, cyangwa usome neza irula n’umurongo w’imibare.',
      rn: 'Harura ibiharuro vy’icumi n’ivy’ubumwe, canke usome neza urupimo n’umurongo w’ibiharuro.',
      ps: 'لسګوني او یووالی وشمېرئ، یا خط کش او د شمېرو کرښه په دقت ولولئ.',
      uk: 'Порахуй десятки й одиниці або уважно прочитай лінійку та числову пряму.',
      ru: 'Посчитай десятки и единицы или внимательно прочитай линейку и числовую прямую.',
      hi: 'दहाई और इकाई के समूह गिनें, या पैमाने व संख्या रेखा को ध्यान से पढ़ें।',
      bn: 'দশক ও এককের দল গোনো, অথবা স্কেল ও সংখ্যারেখা মন দিয়ে পড়ো।',
      ur: 'دہائیوں اور اکائیوں کے گروپ گنیں، یا پیمانے اور نمبر لائن کو غور سے پڑھیں۔',
      ne: 'दशक र एकाइका समूह गन्नुहोस्, वा रुलर र सङ्ख्या रेखा ध्यान दिएर पढ्नुहोस्।',
      ko: '십의 묶음과 일의 개수를 세거나 자와 수직선을 자세히 읽어 보세요.',
      tl: 'Bilangin ang mga sampuan at isahan, o basahing mabuti ang ruler at number line.'
    },
    mult: {
      vi: 'Dùng mảng hàng cột đều nhau hoặc mô hình diện tích để nhân và chia.',
      zh: '借助等组阵列或面积模型，联系乘法和除法并求出总数。',
      ht: 'Sèvi ak gwoup egal yo oswa modèl sifas la pou miltipliye epi divize.',
      sw: 'Tumia safu za makundi sawa au mfano wa eneo kuzidisha na kugawanya.',
      fa: 'از آرایه گروه‌های مساوی یا مدل مساحت برای ضرب و تقسیم استفاده کنید.',
      ln: 'Salelá bituluku ekokani to ndakisa ya etando mpo na kokomisa mbala mpe kokabola.',
      rw: 'Koresha amatsinda angana cyangwa igishushanyo cy’ubuso mu gukuba no kugabanya.',
      rn: 'Koresha imigwi ingana canke igicapo c’uburinganire mu kugwiza no kugabura.',
      ps: 'د ضرب او وېش لپاره د مساوي ډلو جدول یا د مساحت بېلګه وکاروئ.',
      uk: 'Використай таблицю рівних груп або модель площі для множення та ділення.',
      ru: 'Используй массив равных групп или модель площади для умножения и деления.',
      hi: 'गुणा और भाग को जोड़ने के लिए बराबर समूहों की सारणी या क्षेत्रफल मॉडल का उपयोग करें।',
      bn: 'গুণ ও ভাগ বোঝার জন্য সমান দলের সারি বা ক্ষেত্রফল মডেল ব্যবহার করো।',
      ur: 'ضرب اور تقسیم کے لیے برابر گروپوں کی قطاریں یا رقبے کا ماڈل استعمال کریں۔',
      ne: 'गुणन र भाग जोड्न बराबर समूहको तालिका वा क्षेत्रफल नमुना प्रयोग गर्नुहोस्।',
      ko: '같은 묶음 배열이나 넓이 모델을 이용해 곱셈과 나눗셈을 해결해 보세요.',
      tl: 'Gamitin ang pantay na pangkat o area model upang mag-multiply at mag-divide.'
    },
    frac: {
      vi: 'Dùng thanh phân số, mô hình diện tích hoặc tia số để so sánh và tính phân số.',
      zh: '借助分数条、面积模型或数轴来比较和计算分数。',
      ht: 'Sèvi ak bann fraksyon an, modèl sifas la oswa liy nimewo a pou konpare epi kalkile fraksyon yo.',
      sw: 'Tumia mistari ya sehemu, mfano wa eneo au mstari wa namba kulinganisha na kuhesabu sehemu.',
      fa: 'از نوار کسر، مدل مساحت یا خط اعداد برای مقایسه و محاسبه کسرها استفاده کنید.',
      ln: 'Salelá etanda ya biteni ya motuya to molɔngɔ ya mituya mpo na kokokanisa biteni.',
      rw: 'Koresha imirongo y’imigabane cyangwa ishusho kugira ngo ugereranye kandi ubare imigabane.',
      rn: 'Koresha imirongo y’ibice canke igicapo kugira ngo ugereranye kandi uharure ibice.',
      ps: 'د کسرونو د پرتله کولو او حساب لپاره د کسر پټۍ، د مساحت بېلګه یا د شمېرو کرښه وکاروئ.',
      uk: 'Використай смужки дробів, модель площі або числову пряму для порівняння й обчислення дробів.',
      ru: 'Используй полоски дробей, модель площади или числовую прямую для работы с дробями.',
      hi: 'भिन्नों की तुलना और गणना के लिए भिन्न पट्टी, क्षेत्रफल मॉडल या संख्या रेखा का उपयोग करें।',
      bn: 'ভগ্নাংশ তুলনা ও হিসাব করতে ভগ্নাংশের ফালি, ক্ষেত্রফল মডেল বা সংখ্যারেখা ব্যবহার করো।',
      ur: 'کسروں کا موازنہ اور حساب کرنے کے لیے کسر کی پٹی، رقبے کا ماڈل یا نمبر لائن استعمال کریں۔',
      ne: 'भिन्नहरू तुलना र गणना गर्न भिन्न पट्टी, क्षेत्रफल नमुना वा सङ्ख्या रेखा प्रयोग गर्नुहोस्।',
      ko: '분수 막대, 넓이 모델 또는 수직선을 이용해 분수를 비교하고 계산해 보세요.',
      tl: 'Gamitin ang fraction strip, area model, o number line upang paghambingin at lutasin ang mga praksyon.'
    },
    ratio: {
      vi: 'Dùng lưới thập phân 100 ô hoặc sơ đồ tỉ số để tìm phần trăm, tỉ số và đơn vị.',
      zh: '利用百格小数图或比例条形图找出小数、等效比和单位比率。',
      ht: 'Sèvi ak gri desimal 100 kare a oswa dyagram rapò a pou jwenn rapò ak pousantaj.',
      sw: 'Tumia gridi ya desimali ya miraba 100 au mchoro wa uwiano kupata uwiano na desimali.',
      fa: 'از شبکه صدتایی اعشار یا نمودار نسبت برای یافتن نسبت‌های مساوی و نرخ واحد استفاده کنید.',
      ln: 'Salelá etanda ya nkama to elilingi ya bokokani mpo na kozwa bokokani mpe motuya.',
      rw: 'Koresha urukiramende rw’amazu 100 cyangwa igishushanyo cy’igereranya kugira ngo ubone ibipimo.',
      rn: 'Koresha igicapo c’utuzu 100 canke ic’igereranya kugira ngo ubone ibiharuro bingana.',
      ps: 'د اعشاري عددونو، مساوي نسبتونو او واحد نرخ موندلو لپاره سل‌خانیز جدول یا د نسبت ډیاګرام وکاروئ.',
      uk: 'Використай десяткову сітку 100 клітинок або стрічкову діаграму для десяткових дробів і відношень.',
      ru: 'Используй сетку из 100 клеток или схему отношений для десятичных дробей и пропорций.',
      hi: 'दशमलव, समतुल्य अनुपात और इकाई दर खोजने के लिए 100-वर्ग ग्रिड या अनुपात आरेख का उपयोग करें।',
      bn: 'দশমিক, সমতুল্য অনুপাত ও একক হার বের করতে ১০০-ঘরের ছক বা অনুপাত চিত্র ব্যবহার করো।',
      ur: 'اعشاریہ، برابر نسبت اور یونٹ ریٹ معلوم کرنے کے لیے 100 خانوں کا گرڈ یا نسبت کا خاکہ استعمال کریں۔',
      ne: 'दशमलव, समतुल्य अनुपात र एकाइ दर पत्ता लगाउन १००-कोठे तालिका वा अनुपात चित्र प्रयोग गर्नुहोस्।',
      ko: '100칸 소수 격자나 비례 띠 모델을 이용해 소수, 같은 비, 단위 비율을 찾아보세요.',
      tl: 'Gamitin ang 100-square decimal grid o ratio tape diagram upang hanapin ang desimal at ratio.'
    },
    geom: {
      vi: 'Dùng độ dài các cạnh, góc và hình vẽ để tìm diện tích, chu vi, thể tích hoặc phép biến hình.',
      zh: '根据图形的边长、角度和示意图，计算面积、周长、体积或图形变换。',
      ht: 'Sèvi ak longè kote yo, ang yo ak desen an pou jwenn sifas, perimèt, volim oswa transfòmasyon.',
      sw: 'Tumia urefu wa pande, pembe na mchoro kutafuta eneo, mzingo, ujazo au mabadiliko ya umbo.',
      fa: 'از طول اضلاع، زاویه‌ها و شکل هندسی برای یافتن مساحت، محیط، حجم یا تبدیل‌ها استفاده کنید.',
      ln: 'Salelá bolai ya mipanzi, mabolɔngɔ mpe elilingi mpo na kozwa etando, zingazinga to bonene.',
      rw: 'Koresha uburebure bw’impande, imfuruka n’ishusho kugira ngo ubone ubuso, umuzenguruko cyangwa ubunini.',
      rn: 'Koresha uburebure bw’imbavu, imfuruka n’igicapo kugira ngo ubone uburinganire canke ubunini.',
      ps: 'د مساحت، محیط، حجم یا هندسي بدلون موندلو لپاره د ضلعو اوږدوالی، زاویې او شکل وکاروئ.',
      uk: 'Використай довжини сторін, кути та креслення для знаходження площі, периметра, об’єму чи перетворень.',
      ru: 'Используй длины сторон, углы и чертёж для вычисления площади, периметра, объёма или преобразований.',
      hi: 'क्षेत्रफल, परिमाप, आयतन या रूपांतरण निकालने के लिए भुजाओं की लंबाई, कोण और आकृति का उपयोग करें।',
      bn: 'ক্ষেত্রফল, পরিসীমা, আয়তন বা জ্যামিতিক রূপান্তর নির্ণয় করতে বাহুর দৈর্ঘ্য, কোণ ও চিত্র ব্যবহার করো।',
      ur: 'رقبہ، احاطہ، حجم یا ہندسی تبدیلی معلوم کرنے کے لیے اضلاع کی لمبائی، زاویے اور شکل استعمال کریں۔',
      ne: 'क्षेत्रफल, परिमिति, आयतन वा रूपान्तरण निकाल्न भुजाको लम्बाइ, कोण र चित्र प्रयोग गर्नुहोस्।',
      ko: '변의 길이, 각도, 도형 그림을 이용해 넓이, 둘레, 부피 또는 도형 이동을 구해 보세요.',
      tl: 'Gamitin ang haba ng mga gilid, anggulo, at hugis upang hanapin ang area, perimeter, o volume.'
    },
    alg: {
      vi: 'Dùng sơ đồ, lưới tọa độ và hệ số góc để rút gọn biểu thức, viết phương trình hoặc giải hệ.',
      zh: '借助模型、坐标系和斜率来化简表达式、列出方程或求解函数关系。',
      ht: 'Sèvi ak dyagram nan, gri kowòdone a ak pant la pou senplifye ekspresyon epi rezoud ekwasyon.',
      sw: 'Tumia mchoro, gridi ya kuratibu na mteremko kurahisisha usemi na kutatua milinganyo.',
      fa: 'از نمودار، صفحه مختصات و شیب برای ساده‌سازی عبارت‌ها و حل معادله‌ها استفاده کنید.',
      ln: 'Salelá elilingi mpe etanda ya bisika mpo na kosala bimekoli mpe kozwa eyano ya ekwasiɔ.',
      rw: 'Koresha igishushanyo n’imbonerahamwe y’imirongo mu koroshya imvugo no gukemura ingingo z’imibare.',
      rn: 'Koresha igicapo n’imbonerahamwe mu gutorera inyishu ingingo z’ibiharuro.',
      ps: 'د عبارتونو د ساده کولو، معادلو حلولو او خطي اړیکو لپاره ډیاګرام او د همغږۍ شبکه وکاروئ.',
      uk: 'Використай схему, координатну сітку й нахил, щоб спростити вирази та розв’язати рівняння.',
      ru: 'Используй схему, координатную сетку и угловой коэффициент для выражений и уравнений.',
      hi: 'व्यंजकों को सरल करने और समीकरण हल करने के लिए आरेख, निर्देशांक ग्रिड और ढाल का उपयोग करें।',
      bn: 'রাশি সরল করতে ও সমীকরণ সমাধান করতে চিত্র, স্থানাঙ্ক ছক এবং ঢাল ব্যবহার করো।',
      ur: 'عبارتوں کو آسان بنانے اور مساوات حل کرنے کے لیے خاکہ، کوآرڈینیٹ گرڈ اور ڈھلان استعمال کریں۔',
      ne: 'अभिव्यक्ति सरल बनाउन र समीकरण हल गर्न चित्र, निर्देशाङ्क ग्रिड र ढलान प्रयोग गर्नुहोस्।',
      ko: '모델, 좌표평면, 기울기를 활용해 식을 간단히 하고 방정식이나 함수를 풀어 보세요.',
      tl: 'Gamitin ang modelo, coordinate grid, at slope upang pasimplehin ang expression at lutasin ang equation.'
    },
    data: {
      vi: 'Đọc biểu đồ hộp, tia số hoặc không gian mẫu để tìm trung vị, trung bình và xác suất.',
      zh: '读出箱线图、数轴或样本空间，计算中位数、平均数、离散度或概率。',
      ht: 'Li grafik bwat la, liy nimewo a oswa rezilta posib yo pou jwenn medyan, mwayèn ak pwobabilite.',
      sw: 'Soma chati ya sanduku, mstari wa namba au matokeo yanayowezekana kupata wastani na uwezekano.',
      fa: 'نمودار جعبه‌ای، خط اعداد یا حالت‌های ممکن را بخوانید تا میانه، میانگین و احتمال را بیابید.',
      ln: 'Tángá elilingi ya bandakisa mpe mituya mpo na kozwa katikati, mwayene mpe likoki.',
      rw: 'Soma igishushanyo cy’amakuru cyangwa ibishobora kuvamo kugira ngo ubone impuzandengo n’amahirwe.',
      rn: 'Soma igicapo c’ibiharuro canke ibishobora gushika kugira ngo ubone impuzandengo n’amahirwe.',
      ps: 'د منځني، اوسط او احتمال موندلو لپاره بکس پلاټ، د شمېرو کرښه یا ممکنه پایلې ولولئ.',
      uk: 'Прочитай діаграму розмаху, числову пряму або простір подій, щоб знайти медіану, середнє та ймовірність.',
      ru: 'Прочитай диаграмму размаха, числовую прямую или исходы, чтобы найти медиану, среднее и вероятность.',
      hi: 'माध्यिका, माध्य और प्रायिकता निकालने के लिए बॉक्स प्लॉट, संख्या रेखा या संभावित परिणाम पढ़ें।',
      bn: 'মধ্যক, গড় ও সম্ভাবনা নির্ণয় করতে বক্স প্লট, সংখ্যারেখা বা সম্ভাব্য ফলাফল পড়ো।',
      ur: 'وسطانیہ، اوسط اور امکان معلوم کرنے کے لیے باکس پلاٹ، نمبر لائن یا ممکنہ نتائج پڑھیں۔',
      ne: 'मध्यिका, औसत र सम्भाव्यता निकाल्न बक्स प्लट, सङ्ख्या रेखा वा सम्भावित नतिजा पढ्नुहोस्।',
      ko: '상자 그림, 수직선 또는 가능한 경우의 수를 읽어 중앙값, 평균, 확률을 구해 보세요.',
      tl: 'Basahin ang box plot, number line, o mga posibleng resulta upang hanapin ang median, mean, at probability.'
    }
  };

  function buildStemsForKey(stemKey) {
    var pack = IM_STEM_PACKS[stemKey] || IM_STEM_PACKS.count_model;
    var groupKey = IM_STEM_GROUP_MAP[stemKey] || 'count';
    var groupPack = IM_STEM_GROUP_PACKS[groupKey] || IM_STEM_GROUP_PACKS.count;
    var out = {};
    IM_STEM_LANGUAGES.forEach(function (lang) {
      var meta = IM_LANG_META[lang];
      out[lang] = {
        code: lang,
        name: meta.nativeName,
        dir: meta.dir,
        directions: meta.directions,
        stem: pack[lang] || groupPack[lang] || pack.en
      };
    });
    return out;
  }

  /* ---- Pure-Vector Inline SVG Visual Math Models (zero scripts, zero images, zero URLs) ---- */
  var VISUAL_MODEL_TYPES = [
    'ten-frame', 'number-line', 'area-model', 'tape-diagram', 'fraction-strip', 'array-grid',
    'coordinate-grid', 'circle-model', 'right-triangle', 'box-plot', 'scale-figure'
  ];

  var OKABE_ITO_PALETTE = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7',
    blueTint: '#E6F2FA',
    orangeTint: '#FFF4DB'
  };

  var CVD_COLOR_MAP = {
    '#124e45': OKABE_ITO_PALETTE.blue,
    '#b45309': OKABE_ITO_PALETTE.vermillion,
    '#d97706': OKABE_ITO_PALETTE.orange,
    '#92400e': OKABE_ITO_PALETTE.vermillion,
    '#b91c1c': OKABE_ITO_PALETTE.vermillion,
    '#eef6f3': OKABE_ITO_PALETTE.blueTint,
    '#fef3c7': OKABE_ITO_PALETTE.orangeTint
  };

  function mapColorForCvd(val) {
    var key = String(val || '').toLowerCase();
    return Object.prototype.hasOwnProperty.call(CVD_COLOR_MAP, key) ? CVD_COLOR_MAP[key] : val;
  }

  function applyCvdToSvgNodes(nodes) {
    return nodes.map(function (n) {
      var attrs = {};
      Object.keys(n.attrs || {}).forEach(function (k) {
        var v = n.attrs[k];
        attrs[k] = (k === 'fill' || k === 'stroke') ? mapColorForCvd(v) : v;
      });
      return { tag: n.tag, attrs: attrs, text: n.text };
    });
  }

  function isHostCvdActive(doc) {
    try {
      return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    } catch (_) {
      return false;
    }
  }

  function escSvg(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function svgVisualData(spec, opts) {
    if (!spec || typeof spec !== 'object' || VISUAL_MODEL_TYPES.indexOf(spec.type) === -1) return null;
    var useCvd = !!(opts && opts.cvdPalette);
    var label = String(spec.label || ('Visual math model: ' + spec.type));
    var w = 360, h = 110, nodes = [];
    function push(tag, attrs, text) { nodes.push({ tag: tag, attrs: attrs || {}, text: text == null ? '' : String(text) }); }

    if (spec.type === 'ten-frame') {
      var frames = spec.frames === 2 ? 2 : 1;
      var filled = Math.max(0, Math.min(20, Number(spec.filled) || 0));
      var second = Math.max(0, Math.min(20 - filled, Number(spec.second) || 0));
      var crossed = Math.max(0, Math.min(filled, Number(spec.crossed) || 0));
      var cell = 30, gap = 16;
      w = frames === 2 ? (cell * 10 + gap + 24) : (cell * 5 + 24);
      h = cell * 2 + 24;
      for (var f = 0; f < frames; f++) {
        var ox = 12 + f * (cell * 5 + gap), oy = 12;
        push('rect', { x: ox, y: oy, width: cell * 5, height: cell * 2, rx: 4, fill: '#ffffff', stroke: '#1e293b', 'stroke-width': 2 });
        for (var c = 1; c < 5; c++) push('line', { x1: ox + c * cell, y1: oy, x2: ox + c * cell, y2: oy + cell * 2, stroke: '#475569', 'stroke-width': 1.5 });
        push('line', { x1: ox, y1: oy + cell, x2: ox + cell * 5, y2: oy + cell, stroke: '#475569', 'stroke-width': 1.5 });
        for (var k = 0; k < 10; k++) {
          var idx = f * 10 + k;
          var cx = ox + (k % 5) * cell + cell / 2;
          var cy = oy + Math.floor(k / 5) * cell + cell / 2;
          if (idx < filled) {
            push('circle', { cx: cx, cy: cy, r: 9.5, fill: '#124e45', stroke: '#0f172a', 'stroke-width': 1.5 });
            if (idx >= filled - crossed) {
              push('line', { x1: cx - 9, y1: cy - 9, x2: cx + 9, y2: cy + 9, stroke: '#ffffff', 'stroke-width': 2.6 });
              push('line', { x1: cx - 9, y1: cy - 9, x2: cx + 9, y2: cy + 9, stroke: '#b91c1c', 'stroke-width': 1.6 });
              push('line', { x1: cx + 9, y1: cy - 9, x2: cx - 9, y2: cy + 9, stroke: '#b91c1c', 'stroke-width': 1.6 });
            }
          } else if (idx < filled + second) {
            push('circle', { cx: cx, cy: cy, r: 9.5, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2.5 });
            push('circle', { cx: cx, cy: cy, r: 3.5, fill: '#b45309' });
          }
        }
      }
    } else if (spec.type === 'number-line') {
      var ticks = Array.isArray(spec.ticks) && spec.ticks.length >= 2 ? spec.ticks : ['0', '1', '2', '3', '4', '5'];
      var nTicks = ticks.length;
      var padX = 28;
      w = Math.max(320, Math.min(460, nTicks * 46));
      var hasJumps = Array.isArray(spec.jumps) && spec.jumps.length > 0;
      var axisY = hasJumps ? 66 : 44;
      h = hasJumps ? 104 : 82;
      var span = w - padX * 2;
      var tx = function (i) { return padX + (span * i) / (nTicks - 1); };
      push('line', { x1: padX - 10, y1: axisY, x2: w - padX + 10, y2: axisY, stroke: '#1e293b', 'stroke-width': 2.2 });
      push('path', { d: 'M' + (padX - 12) + ' ' + axisY + ' l7 -4 l0 8 z', fill: '#1e293b' });
      push('path', { d: 'M' + (w - padX + 12) + ' ' + axisY + ' l-7 -4 l0 8 z', fill: '#1e293b' });
      for (var ti = 0; ti < nTicks; ti++) {
        var x = tx(ti);
        push('line', { x1: x, y1: axisY - 7, x2: x, y2: axisY + 7, stroke: '#1e293b', 'stroke-width': 1.8 });
        if (String(ticks[ti]) !== '') {
          push('text', { x: x, y: axisY + 23, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: '#0f172a' }, ticks[ti]);
        }
      }
      if (hasJumps) {
        spec.jumps.forEach(function (jp) {
          var x1 = tx(Number(jp.from) || 0), x2 = tx(Number(jp.to) || 0);
          var mid = (x1 + x2) / 2, topY = axisY - 34;
          push('path', { d: 'M' + x1 + ' ' + (axisY - 6) + ' Q' + mid + ' ' + topY + ' ' + x2 + ' ' + (axisY - 6), fill: 'none', stroke: '#124e45', 'stroke-width': 2.2 });
          push('circle', { cx: x2, cy: axisY - 6, r: 3.2, fill: '#124e45' });
          if (jp.label) push('text', { x: mid, y: topY + 6, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#124e45' }, jp.label);
        });
      }
      if (typeof spec.mark === 'number' && spec.mark >= 0 && spec.mark < nTicks) {
        var mx = tx(spec.mark);
        push('circle', { cx: mx, cy: axisY, r: 6.5, fill: '#b45309', stroke: '#ffffff', 'stroke-width': 2 });
        if (spec.markLabel) {
          push('text', { x: mx, y: axisY - 14, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#92400e' }, spec.markLabel);
        }
      }
    } else if (spec.type === 'area-model') {
      var rows = Array.isArray(spec.rows) && spec.rows.length ? spec.rows : ['1'];
      var cols = Array.isArray(spec.cols) && spec.cols.length ? spec.cols : ['1'];
      var cells = Array.isArray(spec.cells) ? spec.cells : [];
      var leftW = 54, topH = 30;
      var colW = cols.length === 1 ? 190 : Math.floor(250 / cols.length);
      var rowH = rows.length === 1 ? 66 : Math.floor(110 / rows.length);
      var totalW = colW * cols.length, totalH = rowH * rows.length;
      w = leftW + totalW + 24;
      h = topH + totalH + (spec.footer ? 28 : 16);
      cols.forEach(function (cl, ci) {
        push('text', { x: leftW + ci * colW + colW / 2, y: topH - 9, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, cl);
      });
      rows.forEach(function (rl, ri) {
        push('text', { x: leftW - 8, y: topH + ri * rowH + rowH / 2 + 5, 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, rl);
      });
      for (var r = 0; r < rows.length; r++) {
        for (var col = 0; col < cols.length; col++) {
          var rx = leftW + col * colW, ry = topH + r * rowH;
          var shadeCell = (r + col) % 2 === 0 ? '#eef6f3' : '#f8fafc';
          if (spec.highlight && spec.highlight[0] === r && spec.highlight[1] === col) shadeCell = '#fef3c7';
          push('rect', { x: rx, y: ry, width: colW, height: rowH, fill: shadeCell, stroke: '#124e45', 'stroke-width': 2 });
          var txt = cells[r] && cells[r][col] != null ? cells[r][col] : '';
          if (txt !== '') {
            push('text', { x: rx + colW / 2, y: ry + rowH / 2 + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#0f172a' }, txt);
          }
        }
      }
      if (spec.footer) {
        push('text', { x: leftW + totalW / 2, y: topH + totalH + 19, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: '#334155' }, spec.footer);
      }
    } else if (spec.type === 'tape-diagram') {
      var parts = Array.isArray(spec.parts) && spec.parts.length ? spec.parts : ['?', '?'];
      var hasSecond = !!(spec.secondRow && Array.isArray(spec.secondRow.parts) && spec.secondRow.parts.length);
      var barX = hasSecond ? 74 : 20, barW = hasSecond ? 270 : 320, barY = 34, barH = 38;
      w = 360;
      h = hasSecond ? 132 : 88;
      if (spec.total != null && String(spec.total) !== '') {
        push('path', { d: 'M' + barX + ' 26 L' + barX + ' 20 L' + (barX + barW) + ' 20 L' + (barX + barW) + ' 26', fill: 'none', stroke: '#1e293b', 'stroke-width': 1.8 });
        push('text', { x: barX + barW / 2, y: 15, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, spec.total);
      }
      if (spec.topLabel) {
        push('text', { x: barX - 8, y: barY + barH / 2 + 5, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, spec.topLabel);
      }
      var partW = barW / parts.length;
      parts.forEach(function (pt, pi) {
        var px = barX + pi * partW;
        var isQ = String(pt).indexOf('?') !== -1;
        push('rect', { x: px, y: barY, width: partW, height: barH, fill: isQ ? '#fef3c7' : '#eef6f3', stroke: '#124e45', 'stroke-width': 2 });
        push('text', { x: px + partW / 2, y: barY + barH / 2 + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, pt);
      });
      if (hasSecond) {
        var sParts = spec.secondRow.parts;
        var sY = barY + barH + 16;
        var sW = spec.secondRow.widthRatio ? Math.max(60, Math.round(barW * spec.secondRow.widthRatio)) : barW;
        var spW = sW / sParts.length;
        if (spec.secondRow.label) {
          push('text', { x: barX - 8, y: sY + barH / 2 + 5, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, spec.secondRow.label);
        }
        sParts.forEach(function (pt, pi) {
          var px = barX + pi * spW;
          var isQ = String(pt).indexOf('?') !== -1;
          push('rect', { x: px, y: sY, width: spW, height: barH, fill: isQ ? '#fef3c7' : '#f1f5f9', stroke: '#334155', 'stroke-width': 2 });
          push('text', { x: px + spW / 2, y: sY + barH / 2 + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, pt);
        });
      }
    } else if (spec.type === 'fraction-strip') {
      var strips = Array.isArray(spec.strips) && spec.strips.length ? spec.strips : [{ denom: 4, shaded: 1, label: '1/4' }];
      var sX = 16, sW = 264, sH = 30, sGap = 14;
      w = 356;
      h = 20 + strips.length * sH + (strips.length - 1) * sGap;
      strips.forEach(function (st, si) {
        var denom = Math.max(1, Math.min(16, Number(st.denom) || 1));
        var shaded = Math.max(0, Math.min(denom, Number(st.shaded) || 0));
        var shaded2 = Math.max(0, Math.min(denom - shaded, Number(st.shaded2) || 0));
        var sy = 10 + si * (sH + sGap);
        var segW = sW / denom;
        for (var i = 0; i < denom; i++) {
          var fill = i < shaded ? '#124e45' : (i < shaded + shaded2 ? '#d97706' : '#ffffff');
          push('rect', { x: sX + i * segW, y: sy, width: segW, height: sH, fill: fill, stroke: '#1e293b', 'stroke-width': 1.6 });
          if (denom <= 8 && (i < shaded || i < shaded + shaded2)) {
            push('text', { x: sX + i * segW + segW / 2, y: sy + sH / 2 + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#ffffff' }, '1/' + denom);
          }
        }
        if (st.label) {
          push('text', { x: sX + sW + 10, y: sy + sH / 2 + 5, 'text-anchor': 'start', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, st.label);
        }
      });
    } else if (spec.type === 'array-grid') {
      var aRows = Math.max(1, Math.min(10, Number(spec.rows) || 3));
      var aCols = Math.max(1, Math.min(10, Number(spec.cols) || 4));
      var mode = spec.mode || 'dots';
      var aShaded = spec.shaded != null ? Math.max(0, Math.min(aRows * aCols, Number(spec.shaded))) : aRows * aCols;
      var aShaded2 = Math.max(0, Math.min(aRows * aCols - aShaded, Number(spec.shaded2) || 0));
      var step = mode === 'hundredths' ? 14 : 24;
      var oxA = spec.rowLabel ? 64 : 18;
      var oyA = spec.colLabel ? 28 : 14;
      w = Math.max(220, oxA + aCols * step + 22);
      h = oyA + aRows * step + 18;
      if (spec.colLabel) {
        push('text', { x: oxA + (aCols * step) / 2, y: oyA - 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, spec.colLabel);
      }
      if (spec.rowLabel) {
        push('text', { x: oxA - 8, y: oyA + (aRows * step) / 2 + 4, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, spec.rowLabel);
      }
      for (var ar = 0; ar < aRows; ar++) {
        for (var ac = 0; ac < aCols; ac++) {
          var cellIdx = ar * aCols + ac;
          var xA = oxA + ac * step, yA = oyA + ar * step;
          if (mode === 'dots') {
            var dotFill = cellIdx < aShaded ? '#124e45' : '#e2e8f0';
            push('circle', { cx: xA + step / 2, cy: yA + step / 2, r: 7.5, fill: dotFill, stroke: '#0f172a', 'stroke-width': 1.2 });
          } else {
            var sqFill = cellIdx < aShaded ? '#124e45' : (cellIdx < aShaded + aShaded2 ? '#d97706' : '#ffffff');
            push('rect', { x: xA, y: yA, width: step, height: step, fill: sqFill, stroke: '#334155', 'stroke-width': mode === 'hundredths' ? 0.9 : 1.4 });
          }
        }
      }
    } else if (spec.type === 'coordinate-grid') {
      var minX = Number.isFinite(Number(spec.minX)) ? Number(spec.minX) : -5;
      var maxX = Number.isFinite(Number(spec.maxX)) ? Number(spec.maxX) : 5;
      var minY = Number.isFinite(Number(spec.minY)) ? Number(spec.minY) : -5;
      var maxY = Number.isFinite(Number(spec.maxY)) ? Number(spec.maxY) : 5;
      if (maxX <= minX) maxX = minX + 5;
      if (maxY <= minY) maxY = minY + 5;
      var stepX = Number(spec.stepX) > 0 ? Number(spec.stepX) : (maxX - minX > 8 ? 2 : 1);
      var stepY = Number(spec.stepY) > 0 ? Number(spec.stepY) : (maxY - minY > 8 ? 2 : 1);
      var padL = 34, padR = 26, padT = 18, padB = 28;
      var plotW = 240, plotH = 160;
      w = padL + plotW + padR;
      h = padT + plotH + padB;
      var gx = function (xv) { return Math.round((padL + ((xv - minX) / (maxX - minX)) * plotW) * 10) / 10; };
      var gy = function (yv) { return Math.round((padT + ((maxY - yv) / (maxY - minY)) * plotH) * 10) / 10; };
      push('rect', { x: padL, y: padT, width: plotW, height: plotH, fill: '#ffffff', stroke: '#94a3b8', 'stroke-width': 1 });
      for (var xv = Math.ceil(minX / stepX) * stepX; xv <= maxX + 1e-6; xv += stepX) {
        var xPos = gx(xv);
        push('line', { x1: xPos, y1: padT, x2: xPos, y2: padT + plotH, stroke: Math.abs(xv) < 1e-6 ? '#0f172a' : '#cbd5e1', 'stroke-width': Math.abs(xv) < 1e-6 ? 2 : 1 });
        push('text', { x: xPos, y: padT + plotH + 15, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 600, fill: '#334155' }, String(Math.round(xv * 100) / 100));
      }
      for (var yv = Math.ceil(minY / stepY) * stepY; yv <= maxY + 1e-6; yv += stepY) {
        var yPos = gy(yv);
        push('line', { x1: padL, y1: yPos, x2: padL + plotW, y2: yPos, stroke: Math.abs(yv) < 1e-6 ? '#0f172a' : '#cbd5e1', 'stroke-width': Math.abs(yv) < 1e-6 ? 2 : 1 });
        push('text', { x: padL - 6, y: yPos + 3.5, 'text-anchor': 'end', 'font-size': 10, 'font-weight': 600, fill: '#334155' }, String(Math.round(yv * 100) / 100));
      }
      if (minX <= 0 && maxX >= 0) push('text', { x: gx(0) + 6, y: padT + 10, 'text-anchor': 'start', 'font-size': 11, 'font-weight': 700, fill: '#0f172a' }, 'y');
      if (minY <= 0 && maxY >= 0) push('text', { x: padL + plotW + 10, y: gy(0) + 4, 'text-anchor': 'start', 'font-size': 11, 'font-weight': 700, fill: '#0f172a' }, 'x');
      if (Array.isArray(spec.polygons)) {
        spec.polygons.forEach(function (pg) {
          if (!pg || !Array.isArray(pg.pts) || pg.pts.length < 3) return;
          var ptsStr = pg.pts.map(function (p) { return gx(p[0]) + ',' + gy(p[1]); }).join(' ');
          push('polygon', { points: ptsStr, fill: pg.fill || '#eef6f3', stroke: pg.stroke || '#124e45', 'stroke-width': 2 });
          if (pg.label) {
            var cxP = pg.pts.reduce(function (s, p) { return s + gx(p[0]); }, 0) / pg.pts.length;
            var cyP = pg.pts.reduce(function (s, p) { return s + gy(p[1]); }, 0) / pg.pts.length;
            push('text', { x: Math.round(cxP * 10) / 10, y: Math.round((cyP + 4) * 10) / 10, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#0f172a' }, pg.label);
          }
        });
      }
      if (Array.isArray(spec.lines)) {
        spec.lines.forEach(function (ln) {
          var attrs = { x1: gx(ln.x1), y1: gy(ln.y1), x2: gx(ln.x2), y2: gy(ln.y2), stroke: ln.color || '#124e45', 'stroke-width': 2.2 };
          if (ln.dashed) attrs['stroke-dasharray'] = '5,4';
          push('line', attrs);
          if (ln.label) {
            push('text', { x: (gx(ln.x1) + gx(ln.x2)) / 2 + 6, y: (gy(ln.y1) + gy(ln.y2)) / 2 - 4, 'text-anchor': 'start', 'font-size': 11, 'font-weight': 700, fill: ln.color || '#124e45' }, ln.label);
          }
        });
      }
      if (Array.isArray(spec.points)) {
        spec.points.forEach(function (pt) {
          var px = gx(pt.x), py = gy(pt.y);
          push('circle', { cx: px, cy: py, r: 4.5, fill: pt.color || '#124e45', stroke: '#ffffff', 'stroke-width': 1.5 });
          if (pt.label) {
            var anchor = px > padL + plotW - 44 ? 'end' : 'start';
            var dxL = anchor === 'end' ? -7 : 7;
            var dyL = py < padT + 18 ? 14 : -7;
            push('text', { x: px + dxL, y: py + dyL, 'text-anchor': anchor, 'font-size': 11, 'font-weight': 700, fill: '#0f172a' }, pt.label);
          }
        });
      }
    } else if (spec.type === 'circle-model') {
      w = 240;
      h = spec.footer ? 168 : 148;
      var cCx = 120, cCy = 74, cR = 54;
      push('circle', { cx: cCx, cy: cCy, r: cR, fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2.4 });
      if (spec.shadedSector === 'half') {
        push('path', { d: 'M' + (cCx - cR) + ' ' + cCy + ' A' + cR + ' ' + cR + ' 0 0 1 ' + (cCx + cR) + ' ' + cCy + ' Z', fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2 });
      } else if (spec.shadedSector === 'quarter') {
        push('path', { d: 'M' + cCx + ' ' + cCy + ' L' + (cCx + cR) + ' ' + cCy + ' A' + cR + ' ' + cR + ' 0 0 0 ' + cCx + ' ' + (cCy - cR) + ' Z', fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2 });
      }
      push('circle', { cx: cCx, cy: cCy, r: 3.5, fill: '#0f172a' });
      if (spec.diameterLabel) {
        push('line', { x1: cCx - cR, y1: cCy, x2: cCx + cR, y2: cCy, stroke: '#b45309', 'stroke-width': 2.4 });
        push('text', { x: cCx, y: cCy - 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, spec.diameterLabel);
      }
      if (spec.radiusLabel) {
        push('line', { x1: cCx, y1: cCy, x2: cCx + cR, y2: cCy, stroke: '#b45309', 'stroke-width': 2.4 });
        push('text', { x: cCx + cR / 2, y: cCy - 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, spec.radiusLabel);
      }
      if (spec.footer) {
        push('text', { x: cCx, y: h - 10, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: '#334155' }, spec.footer);
      }
    } else if (spec.type === 'right-triangle') {
      w = 270;
      h = spec.footer ? 166 : 144;
      var x0 = 64, y0 = 122, x1 = 214, y1 = 26;
      push('polygon', { points: x0 + ',' + y0 + ' ' + x1 + ',' + y0 + ' ' + x0 + ',' + y1, fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2.4 });
      push('polyline', { points: x0 + ',' + (y0 - 14) + ' ' + (x0 + 14) + ',' + (y0 - 14) + ' ' + (x0 + 14) + ',' + y0, fill: 'none', stroke: '#0f172a', 'stroke-width': 1.8 });
      if (spec.legA) push('text', { x: x0 - 10, y: (y0 + y1) / 2 + 4, 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, spec.legA);
      if (spec.legB) push('text', { x: (x0 + x1) / 2, y: y0 + 18, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, spec.legB);
      if (spec.hyp) push('text', { x: (x0 + x1) / 2 + 12, y: (y0 + y1) / 2 - 6, 'text-anchor': 'start', 'font-size': 13, 'font-weight': 700, fill: '#b45309' }, spec.hyp);
      if (spec.footer) push('text', { x: w / 2, y: h - 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: '#334155' }, spec.footer);
    } else if (spec.type === 'box-plot') {
      var sMin = Number.isFinite(Number(spec.scaleMin)) ? Number(spec.scaleMin) : 0;
      var sMax = Number.isFinite(Number(spec.scaleMax)) ? Number(spec.scaleMax) : 20;
      if (sMax <= sMin) sMax = sMin + 10;
      var bPad = 28, bSpan = 304;
      w = 360;
      h = spec.footer ? 124 : 104;
      var bxPos = function (v) { return Math.round((bPad + ((Number(v) - sMin) / (sMax - sMin)) * bSpan) * 10) / 10; };
      var xMin = bxPos(spec.min), xQ1 = bxPos(spec.q1), xMed = bxPos(spec.med), xQ3 = bxPos(spec.q3), xMax = bxPos(spec.max);
      var midY = 38, boxH = 26, axY = 74;
      push('line', { x1: xMin, y1: midY, x2: xQ1, y2: midY, stroke: '#124e45', 'stroke-width': 2.2 });
      push('line', { x1: xQ3, y1: midY, x2: xMax, y2: midY, stroke: '#124e45', 'stroke-width': 2.2 });
      push('line', { x1: xMin, y1: midY - 9, x2: xMin, y2: midY + 9, stroke: '#124e45', 'stroke-width': 2.2 });
      push('line', { x1: xMax, y1: midY - 9, x2: xMax, y2: midY + 9, stroke: '#124e45', 'stroke-width': 2.2 });
      push('rect', { x: xQ1, y: midY - boxH / 2, width: Math.max(4, xQ3 - xQ1), height: boxH, fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2.2 });
      push('line', { x1: xMed, y1: midY - boxH / 2, x2: xMed, y2: midY + boxH / 2, stroke: '#b45309', 'stroke-width': 3 });
      push('text', { x: xMin, y: midY - 14, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#334155' }, String(spec.min));
      push('text', { x: xQ1, y: midY - 16, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#124e45' }, 'Q1:' + spec.q1);
      push('text', { x: xMed, y: midY + 24, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#92400e' }, 'Med:' + spec.med);
      push('text', { x: xQ3, y: midY - 16, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#124e45' }, 'Q3:' + spec.q3);
      push('text', { x: xMax, y: midY - 14, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#334155' }, String(spec.max));
      push('line', { x1: bPad - 8, y1: axY, x2: bPad + bSpan + 8, y2: axY, stroke: '#1e293b', 'stroke-width': 1.8 });
      var bTicks = Array.isArray(spec.ticks) && spec.ticks.length >= 2 ? spec.ticks : [String(sMin), String(sMax)];
      bTicks.forEach(function (tk, ti) {
        var txp = bPad + (bSpan * ti) / (bTicks.length - 1);
        push('line', { x1: txp, y1: axY - 5, x2: txp, y2: axY + 5, stroke: '#1e293b', 'stroke-width': 1.5 });
        push('text', { x: txp, y: axY + 18, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: '#0f172a' }, tk);
      });
      if (spec.footer) push('text', { x: w / 2, y: h - 6, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: '#334155' }, spec.footer);
    } else if (spec.type === 'scale-figure') {
      w = 360;
      h = 132;
      var sh = spec.shape || 'rect';
      var orig = spec.orig || { label: 'Original', dims: ['', ''] };
      var scl = spec.scaled || { label: 'Scaled', dims: ['', ''] };
      if (sh === 'triangle') {
        push('polygon', { points: '34,104 114,104 34,44', fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2.2 });
        push('polygon', { points: '204,108 326,108 204,26', fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2.2 });
      } else if (sh === 'cylinder') {
        push('ellipse', { cx: 78, cy: 40, rx: 34, ry: 11, fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2 });
        push('rect', { x: 44, y: 40, width: 68, height: 58, fill: '#eef6f3', stroke: 'none' });
        push('line', { x1: 44, y1: 40, x2: 44, y2: 98, stroke: '#124e45', 'stroke-width': 2 });
        push('line', { x1: 112, y1: 40, x2: 112, y2: 98, stroke: '#124e45', 'stroke-width': 2 });
        push('ellipse', { cx: 78, cy: 98, rx: 34, ry: 11, fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2 });
        push('rect', { x: 204, y: 34, width: 124, height: 68, rx: 8, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2 });
      } else {
        push('rect', { x: 34, y: 44, width: 84, height: 56, fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2.2 });
        push('rect', { x: 204, y: 28, width: 124, height: 78, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2.2 });
      }
      push('line', { x1: 132, y1: 68, x2: 186, y2: 68, stroke: '#0f172a', 'stroke-width': 2 });
      push('path', { d: 'M188 68 l-8 -5 l0 10 z', fill: '#0f172a' });
      if (spec.arrowLabel) push('text', { x: 160, y: 58, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, spec.arrowLabel);
      if (orig.label) push('text', { x: 76, y: 122, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, orig.label);
      if (scl.label) push('text', { x: 266, y: 124, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, scl.label);
      if (orig.dims && orig.dims[0]) push('text', { x: 76, y: sh === 'cylinder' ? 24 : 36, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#124e45' }, orig.dims[0]);
      if (orig.dims && orig.dims[1]) push('text', { x: 76, y: sh === 'cylinder' ? 74 : 76, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#0f172a' }, orig.dims[1]);
      if (scl.dims && scl.dims[0]) push('text', { x: 266, y: sh === 'cylinder' ? 60 : 20, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#92400e' }, scl.dims[0]);
      if (scl.dims && scl.dims[1]) push('text', { x: 266, y: sh === 'cylinder' ? 82 : 72, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#0f172a' }, scl.dims[1]);
    }
    return { width: w, height: h, label: label, type: spec.type, cvdPalette: useCvd, nodes: useCvd ? applyCvdToSvgNodes(nodes) : nodes };
  }

  function renderVisualSvg(spec, opts) {
    var d = svgVisualData(spec, opts);
    if (!d) return '';
    var inner = '<title>' + escSvg(d.label) + '</title>' + d.nodes.map(function (n) {
      var a = Object.keys(n.attrs).map(function (k) { return ' ' + k + '="' + escSvg(n.attrs[k]) + '"'; }).join('');
      return n.text ? '<' + n.tag + a + '>' + escSvg(n.text) + '</' + n.tag + '>' : '<' + n.tag + a + '/>';
    }).join('');
    var cvdAttr = d.cvdPalette ? ' data-cvd-palette="okabe-ito"' : '';
    return '<svg class="q-visual-svg" viewBox="0 0 ' + d.width + ' ' + d.height + '" width="' + d.width + '" height="' + d.height + '" role="img" focusable="false" aria-label="' + escSvg(d.label) + '" data-cvd-cue="visual-' + escSvg(d.type) + '"' + cvdAttr + '>' + inner + '</svg>';
  }

  function buildVisualSvgNode(doc, spec, opts) {
    var cvdOn = opts && typeof opts.cvdPalette === 'boolean' ? opts.cvdPalette : isHostCvdActive(doc);
    var d = svgVisualData(spec, { cvdPalette: cvdOn });
    if (!d || !doc || typeof doc.createElementNS !== 'function') return null;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = doc.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'q-visual-svg');
    svg.setAttribute('viewBox', '0 0 ' + d.width + ' ' + d.height);
    svg.setAttribute('width', String(d.width));
    svg.setAttribute('height', String(d.height));
    svg.setAttribute('role', 'img');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('aria-label', d.label);
    svg.setAttribute('data-cvd-cue', 'visual-' + d.type);
    if (d.cvdPalette) svg.setAttribute('data-cvd-palette', 'okabe-ito');
    var title = doc.createElementNS(ns, 'title');
    title.textContent = d.label;
    svg.appendChild(title);
    d.nodes.forEach(function (n) {
      var el = doc.createElementNS(ns, n.tag);
      Object.keys(n.attrs).forEach(function (k) { el.setAttribute(k, String(n.attrs[k])); });
      if (n.text) el.textContent = n.text;
      svg.appendChild(el);
    });
    return svg;
  }

  var imCheckpoints = [];
  var imItems = [];
  var im68Checkpoints = [];
  var im68Items = [];
  var classifySets = [];
  var classifyItems = [];

  function addImCheckpoint(cfg) {
    var col = cfg.collection || 'im-k5';
    var targetSets = col === 'im-68' ? im68Checkpoints : imCheckpoints;
    var targetItems = col === 'im-68' ? im68Items : imItems;
    var stems = buildStemsForKey(cfg.stemKey);
    var built = cfg.rows.map(function (row, idx) {
      var std = row[4] || cfg.standard;
      var itemObj = {
        id: cfg.codePrefix + '-' + (idx + 1),
        collection: col,
        setId: cfg.id,
        setTitle: cfg.title,
        unit: cfg.unit,
        unitTitle: cfg.unitTitle,
        subject: 'math',
        grade: cfg.grade,
        standard: std,
        skill: cfg.skill,
        dok: row[0],
        line: '[STD:' + std + '] [DOK:' + row[0] + '] ' + row[1],
        rationale: row[2],
        visual: row[3],
        stemKey: cfg.stemKey,
        stems: stems
      };
      targetItems.push(itemObj);
      return itemObj;
    });
    targetSets.push({
      id: cfg.id,
      collection: col,
      subject: 'math',
      grade: cfg.grade,
      unit: cfg.unit,
      unitTitle: cfg.unitTitle,
      title: cfg.title,
      standard: cfg.standard,
      skill: cfg.skill,
      stemKey: cfg.stemKey,
      stems: stems,
      items: built
    });
  }

  /* ---- Grade K: Illustrative Math–Aligned Unit Checkpoints (5 units × 5 = 25 items) ---- */
  addImCheckpoint({
    id: 'im-k-u1', codePrefix: 'IM.K.U1', grade: 'K', unit: 'Unit 1',
    unitTitle: 'Math in Our World (Counting Groups 1–10)',
    title: 'IM Grade K · Unit 1 Checkpoint: Counting Groups 1–10',
    standard: 'CCSS.MATH.K.CC.B.5', skill: 'Counting groups and dot arrangements', stemKey: 'count_model',
    rows: [
      [1, 'Count the dots in this array. How many dots are there? | *6 | 5 | 7', 'Count two rows of 3 dots to find 6 dots in all.', { type: 'array-grid', rows: 2, cols: 3, shaded: 6, mode: 'dots', label: 'Array of 2 rows of 3 dots totaling 6' }],
      [1, 'How many dots are shown on this ten-frame? | 4 | *7 | 8', 'The top row has 5 dots and the bottom row has 2 more, making 7.', { type: 'ten-frame', frames: 1, filled: 7, label: 'Ten-frame with 7 dots' }],
      [1, 'Count the counters in this grid. How many are there? | 7 | 9 | *8', 'Two rows of 4 counters equal 8 counters.', { type: 'array-grid', rows: 2, cols: 4, shaded: 8, mode: 'dots', label: 'Array of 2 rows of 4 dots totaling 8' }],
      [2, 'The ten-frame shows 5 dots in the top row and 4 dots in the bottom row. How many dots in all? | *9 | 8 | 10', 'Start at 5 for the full top row and count on 4 to reach 9.', { type: 'ten-frame', frames: 1, filled: 9, label: 'Ten-frame with 9 dots' }],
      [2, 'A teacher puts 10 counters into a ten-frame so every box is full. How many boxes are empty? | 1 | 2 | *0', 'A ten-frame has 10 boxes. When all 10 hold counters, 0 boxes are empty.', { type: 'ten-frame', frames: 1, filled: 10, label: 'Full ten-frame with 10 dots' }]
    ]
  });
  addImCheckpoint({
    id: 'im-k-u2', codePrefix: 'IM.K.U2', grade: 'K', unit: 'Unit 2',
    unitTitle: 'Numbers 1–10 on Ten-Frames & Comparisons',
    title: 'IM Grade K · Unit 2 Checkpoint: Numbers 1–10 & Comparing',
    standard: 'CCSS.MATH.K.CC.C.6', skill: 'Comparing quantities within 10', stemKey: 'ten_frame',
    rows: [
      [1, 'How many counters are on this ten-frame? | 5 | *6 | 4', 'Five dots fill the top row and 1 dot is on the bottom row.', { type: 'ten-frame', frames: 1, filled: 6, label: 'Ten-frame showing 6 counters' }],
      [1, 'Compare the top bar of 7 blocks and the bottom bar of 5 blocks. Which bar has more? | The bar with 5 | They are equal | *The bar with 7', 'Seven is greater than 5, so the top bar has more blocks.', { type: 'tape-diagram', topLabel: 'Top', parts: ['7'], secondRow: { label: 'Bottom', parts: ['5'], widthRatio: 0.72 }, label: 'Comparison tape diagram of 7 and 5' }],
      [2, 'Look at the ten-frame showing 4 dark dots and 4 light dots. How many dots are there altogether? | *8 | 6 | 9', 'Four dark dots and 4 light dots make 8 dots in all.', { type: 'ten-frame', frames: 1, filled: 4, second: 4, label: 'Ten-frame with 4 dark and 4 light counters' }],
      [2, 'Which number comes right after 8 on the number line? | 7 | *9 | 10', 'Moving one step forward from 8 lands on 9.', { type: 'number-line', ticks: ['5', '6', '7', '8', '9', '10'], mark: 4, markLabel: '?', label: 'Number line from 5 to 10 with point after 8' }],
      [2, 'A ten-frame has 8 dots. How many fewer than 10 is 8? | 3 | 1 | *2', 'There are 2 empty squares left in the ten-frame.', { type: 'ten-frame', frames: 1, filled: 8, label: 'Ten-frame with 8 filled and 2 empty squares' }]
    ]
  });
  addImCheckpoint({
    id: 'im-k-u3', codePrefix: 'IM.K.U3', grade: 'K', unit: 'Unit 3',
    unitTitle: 'Flat Shapes & Measuring Grids',
    title: 'IM Grade K · Unit 3 Checkpoint: Flat Shapes & Grid Tiles',
    standard: 'CCSS.MATH.K.G.A.2', skill: 'Identifying flat shapes and counting tiles', stemKey: 'shapes_sort',
    rows: [
      [1, 'This flat shape has 4 straight sides and 4 square corners, and all 4 sides are equal. What shape is it? | Triangle | *Square | Circle', 'A square has 4 equal sides and 4 square corners.', { type: 'area-model', rows: ['2'], cols: ['2'], cells: [['Square']], label: 'Square area model with equal sides of 2 units' }],
      [1, 'Count the square tiles in this flat rectangle. How many tiles make the rectangle? | *6 | 4 | 8', 'Two rows of 3 square tiles make 6 tiles.', { type: 'array-grid', rows: 2, cols: 3, shaded: 6, mode: 'squares', label: 'Rectangle made of 2 rows of 3 square tiles' }],
      [2, 'A rectangle is built from 1 row of 5 tiles. How many tiles are used? | 4 | 6 | *5', 'Count each tile across the row: 1, 2, 3, 4, 5.', { type: 'array-grid', rows: 1, cols: 5, shaded: 5, mode: 'squares', label: 'Rectangle made of 1 row of 5 tiles' }],
      [2, 'Look at the 3-by-3 square tile mat with 4 tiles shaded. How many tiles are NOT shaded? | 4 | *5 | 6', 'Out of 9 total tiles, 4 are shaded, leaving 5 unshaded tiles.', { type: 'array-grid', rows: 3, cols: 3, shaded: 4, mode: 'squares', label: '3 by 3 square grid with 4 shaded tiles' }],
      [2, 'Two squares are pushed side by side with no gap. What flat shape do they form together? | *Rectangle | Triangle | Circle', 'Joining two identical squares edge to edge makes a longer rectangle.', { type: 'area-model', rows: ['1'], cols: ['1', '1'], cells: [['Square', 'Square']], label: 'Two squares joined to make a rectangle' }]
    ]
  });
  addImCheckpoint({
    id: 'im-k-u4', codePrefix: 'IM.K.U4', grade: 'K', unit: 'Unit 4',
    unitTitle: 'Understanding Addition & Subtraction Within 10',
    title: 'IM Grade K · Unit 4 Checkpoint: Addition & Subtraction Within 10',
    standard: 'CCSS.MATH.K.OA.A.2', skill: 'Modeling addition and subtraction within 10', stemKey: 'add_sub_10',
    rows: [
      [1, 'The ten-frame shows 5 dark counters and 3 light counters. What is 5 + 3? | 7 | *8 | 9', 'Start at 5 and count on 3 more: 6, 7, 8.', { type: 'ten-frame', frames: 1, filled: 5, second: 3, label: 'Ten-frame with 5 dark and 3 light counters' }],
      [1, 'There were 7 counters on the ten-frame and 2 were crossed out. How many counters are left? | *5 | 4 | 6', 'Taking 2 away from 7 leaves the full top row of 5.', { type: 'ten-frame', frames: 1, filled: 7, crossed: 2, label: 'Ten-frame showing 7 counters with 2 crossed out' }],
      [2, 'Look at the tape diagram with parts 4 and 5. What is the total? | 8 | 10 | *9', 'Putting 4 and 5 together gives a total of 9.', { type: 'tape-diagram', total: '?', parts: ['4', '5'], label: 'Tape diagram with parts 4 and 5' }],
      [2, 'There were 9 counters and 3 were crossed out. Which equation matches the picture? | 9 + 3 = 12 | *9 − 3 = 6 | 6 − 3 = 3', 'Nine counters minus 3 crossed out leaves 6.', { type: 'ten-frame', frames: 1, filled: 9, crossed: 3, label: 'Ten-frame showing 9 counters with 3 crossed out' }],
      [2, 'The tape diagram shows a total of 8 with one part equal to 3. What is the missing part? | *5 | 4 | 11', 'Since 3 + 5 = 8, the missing part is 5.', { type: 'tape-diagram', total: '8', parts: ['3', '?'], label: 'Tape diagram with total 8 and parts 3 and unknown' }]
    ]
  });
  addImCheckpoint({
    id: 'im-k-u5', codePrefix: 'IM.K.U5', grade: 'K', unit: 'Unit 5',
    unitTitle: 'Composing & Decomposing Numbers to 10 (Make 10)',
    title: 'IM Grade K · Unit 5 Checkpoint: Making 10',
    standard: 'CCSS.MATH.K.OA.A.4', skill: 'Finding pairs that make 10', stemKey: 'make_ten',
    rows: [
      [1, 'Look at the ten-frame with 6 dots. How many more dots are needed to make 10? | 3 | *4 | 5', 'Count the 4 empty boxes to complete 10.', { type: 'ten-frame', frames: 1, filled: 6, label: 'Ten-frame with 6 dots and 4 empty spaces' }],
      [1, 'Look at the ten-frame with 3 dots. Which number pairs with 3 to make 10? | *7 | 6 | 8', 'Two boxes are empty in the top row and 5 in the bottom row, making 7.', { type: 'ten-frame', frames: 1, filled: 3, label: 'Ten-frame with 3 dots and 7 empty spaces' }],
      [2, 'The ten-frame shows 8 dark dots and 2 light dots. Which equation shows this way to make 10? | 7 + 3 = 10 | 9 + 1 = 10 | *8 + 2 = 10', 'Eight dark dots plus 2 light dots fill all 10 squares.', { type: 'ten-frame', frames: 1, filled: 8, second: 2, label: 'Ten-frame with 8 dark and 2 light dots' }],
      [2, 'A tape diagram has a total of 10 and one part is 5. What is the other part? | 4 | *5 | 6', 'Five and 5 compose 10.', { type: 'tape-diagram', total: '10', parts: ['5', '?'], label: 'Tape diagram with total 10 and parts 5 and unknown' }],
      [3, 'Which pair of numbers does NOT make 10? | 9 and 1 | 6 and 4 | *7 and 2', 'Seven plus 2 equals 9, not 10.', { type: 'ten-frame', frames: 1, filled: 7, second: 2, label: 'Ten-frame showing 7 dark dots and 2 light dots totaling 9' }]
    ]
  });

  /* ---- Grade 1: Illustrative Math–Aligned Unit Checkpoints (5 units × 5 = 25 items) ---- */
  addImCheckpoint({
    id: 'im-1-u1', codePrefix: 'IM.1.U1', grade: '1', unit: 'Unit 1',
    unitTitle: 'Adding & Subtracting Within 10',
    title: 'IM Grade 1 · Unit 1 Checkpoint: Add & Subtract Within 10',
    standard: 'CCSS.MATH.1.OA.C.6', skill: 'Fluency adding and subtracting within 10', stemKey: 'add_sub_10',
    rows: [
      [1, 'Use the number line jump starting at 4 and jumping +5. Where do you land? | *9 | 8 | 10', 'Starting at 4 and hopping 5 spaces lands on 9.', { type: 'number-line', ticks: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], jumps: [{ from: 4, to: 9, label: '+5' }], mark: 9, label: 'Number line jump from 4 plus 5 to 9' }],
      [1, 'Find 10 − 4 using the ten-frame with 4 counters crossed out. | 5 | *6 | 7', 'Crossing out 4 from 10 leaves 6 counters.', { type: 'ten-frame', frames: 1, filled: 10, crossed: 4, label: 'Ten-frame of 10 with 4 crossed out' }],
      [2, 'What missing addend completes the tape diagram: 6 + ? = 9? | 2 | 4 | *3', 'Count on 3 from 6 to reach 9.', { type: 'tape-diagram', total: '9', parts: ['6', '?'], label: 'Tape diagram with total 9 and parts 6 and unknown' }],
      [2, 'Start at 8 on the number line and jump back 3. What is 8 − 3? | *5 | 4 | 6', 'Jumping back 3 from 8 lands on 5.', { type: 'number-line', ticks: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], jumps: [{ from: 8, to: 5, label: '−3' }], mark: 5, label: 'Number line jump back 3 from 8 to 5' }],
      [2, 'Which addition fact helps you check 9 − 2 = 7? | 9 + 2 = 11 | *7 + 2 = 9 | 7 + 9 = 16', 'Adding the difference 7 and the subtracted part 2 returns the whole 9.', { type: 'tape-diagram', total: '9', parts: ['7', '2'], label: 'Tape diagram with total 9 and parts 7 and 2' }]
    ]
  });
  addImCheckpoint({
    id: 'im-1-u2', codePrefix: 'IM.1.U2', grade: '1', unit: 'Unit 2',
    unitTitle: 'Story Problems Within 20',
    title: 'IM Grade 1 · Unit 2 Checkpoint: Story Problems Within 20',
    standard: 'CCSS.MATH.1.OA.A.1', skill: 'Solving word problems within 20 with tape diagrams', stemKey: 'add_sub_20',
    rows: [
      [1, 'Noah has 9 red marbles and 6 blue marbles. Use the tape diagram to find how many marbles he has in all. | 14 | *15 | 16', 'Make a ten: 9 + 1 = 10, then 10 + 5 = 15.', { type: 'tape-diagram', total: '?', parts: ['9', '6'], label: 'Tape diagram with parts 9 and 6' }],
      [2, 'A tray held 14 muffins. Some were eaten, and 8 are left. How many muffins were eaten? | *6 | 5 | 7', 'Subtract 8 from 14: 14 − 8 = 6.', { type: 'tape-diagram', total: '14', parts: ['8', '?'], label: 'Tape diagram with total 14 and parts 8 and unknown' }],
      [2, 'Elena collected 13 leaves and Priya collected 7 leaves. How many more leaves did Elena collect? | 5 | 7 | *6', 'Compare 13 and 7: 7 + 6 = 13.', { type: 'tape-diagram', topLabel: 'Elena', parts: ['13'], secondRow: { label: 'Priya', parts: ['7', '?'] }, label: 'Comparison tape diagram of 13 versus 7 plus unknown' }],
      [2, 'Some birds sat on a wire. Then 5 more landed. Now there are 12 birds. How many sat on the wire first? | 6 | *7 | 17', 'Undo adding 5: 12 − 5 = 7 birds at first.', { type: 'tape-diagram', total: '12', parts: ['?', '5'], label: 'Tape diagram with total 12 and parts unknown and 5' }],
      [3, 'Which story matches the tape diagram with total 16 and parts 9 and ? | *Lin needs 16 stickers and has 9. How many more does she need? | Lin has 16 stickers and gets 9 more. How many now? | Lin has 9 stickers and gives 16 away.', 'The unknown is the missing part needed to build from 9 up to 16.', { type: 'tape-diagram', total: '16', parts: ['9', '?'], label: 'Tape diagram with total 16 and parts 9 and unknown' }]
    ]
  });
  addImCheckpoint({
    id: 'im-1-u3', codePrefix: 'IM.1.U3', grade: '1', unit: 'Unit 3',
    unitTitle: 'Adding & Subtracting Within 20 (Make a Ten)',
    title: 'IM Grade 1 · Unit 3 Checkpoint: Make-a-Ten Within 20',
    standard: 'CCSS.MATH.1.OA.C.6', skill: 'Adding and subtracting within 20 using double ten-frames', stemKey: 'add_sub_20',
    rows: [
      [1, 'The double ten-frame shows 8 dark counters and 5 light counters. What is 8 + 5? | 12 | *13 | 14', 'Two light counters fill the first ten-frame to make 10, leaving 3 more: 10 + 3 = 13.', { type: 'ten-frame', frames: 2, filled: 8, second: 5, label: 'Double ten-frame showing 8 dark and 5 light counters' }],
      [1, 'Use the double ten-frame to find 9 + 7. | *16 | 15 | 17', 'Move 1 from 7 to make 10, leaving 6: 10 + 6 = 16.', { type: 'ten-frame', frames: 2, filled: 9, second: 7, label: 'Double ten-frame showing 9 dark and 7 light counters' }],
      [2, 'The double ten-frame starts with 15 counters and 6 are crossed out. What is 15 − 6? | 8 | 10 | *9', 'Take away 5 to reach 10, then take away 1 more to get 9.', { type: 'ten-frame', frames: 2, filled: 15, crossed: 6, label: 'Double ten-frame showing 15 counters with 6 crossed out' }],
      [2, 'Which expression equals 7 + 6 by making a ten first? | 10 + 2 | *10 + 3 | 10 + 4', 'Split 6 into 3 + 3 so 7 + 3 = 10, then 10 + 3 = 13.', { type: 'ten-frame', frames: 2, filled: 7, second: 6, label: 'Double ten-frame showing 7 dark and 6 light counters' }],
      [2, 'Use the double ten-frame showing 17 counters with 8 crossed out. What is 17 − 8? | *9 | 8 | 11', 'Take away 7 to reach 10, then 1 more leaves 9.', { type: 'ten-frame', frames: 2, filled: 17, crossed: 8, label: 'Double ten-frame showing 17 counters with 8 crossed out' }]
    ]
  });
  addImCheckpoint({
    id: 'im-1-u4', codePrefix: 'IM.1.U4', grade: '1', unit: 'Unit 4',
    unitTitle: 'Place Value — Tens & Ones to 99',
    title: 'IM Grade 1 · Unit 4 Checkpoint: Tens & Ones to 99',
    standard: 'CCSS.MATH.1.NBT.B.2', skill: 'Understanding two-digit place value', stemKey: 'place_value',
    rows: [
      [1, 'The double ten-frame shows 1 full ten and 6 ones. What number is shown? | 61 | *16 | 15', 'One ten is 10, plus 6 ones makes 16.', { type: 'ten-frame', frames: 2, filled: 16, label: 'Double ten-frame showing 1 ten and 6 ones' }],
      [1, 'Look at the tape diagram with 4 tens (40) and 7 ones (7). What two-digit number do they make? | *47 | 74 | 11', 'Four tens make 40 and 7 ones make 47.', { type: 'tape-diagram', total: '?', parts: ['40', '7'], label: 'Tape diagram showing 40 and 7' }],
      [2, 'A grid has 3 rows of 10 shaded squares. What number does it represent? | 13 | 20 | *30', 'Three rows of 10 equal 3 tens, or 30.', { type: 'array-grid', rows: 3, cols: 10, shaded: 30, mode: 'squares', rowLabel: '3 tens', label: '3 rows of 10 squares totaling 30' }],
      [2, 'Which number has 7 tens and 2 ones? | 27 | *72 | 70', 'Seven tens = 70 and 2 ones = 2, so 70 + 2 = 72.', { type: 'tape-diagram', total: '72', parts: ['70', '2'], label: 'Tape diagram showing 70 and 2' }],
      [3, 'Which comparison is true for 54 and 45? | 54 < 45 | 54 = 45 | *54 > 45', 'Compare the tens first: 5 tens is greater than 4 tens.', { type: 'number-line', ticks: ['40', '45', '50', '54', '60'], mark: 3, markLabel: '54', label: 'Number line showing 45 and 54' }]
    ]
  });
  addImCheckpoint({
    id: 'im-1-u5', codePrefix: 'IM.1.U5', grade: '1', unit: 'Unit 5',
    unitTitle: 'Adding Within 100 Using Place Value',
    title: 'IM Grade 1 · Unit 5 Checkpoint: Adding Within 100',
    standard: 'CCSS.MATH.1.NBT.C.4', skill: 'Adding two-digit numbers within 100', stemKey: 'add_sub_100',
    rows: [
      [1, 'Use the number line jump: start at 34 and add 20. What is 34 + 20? | 44 | *54 | 64', 'Adding 2 tens to 34 increases the tens digit from 3 to 5, giving 54.', { type: 'number-line', ticks: ['34', '44', '54', '64'], jumps: [{ from: 0, to: 2, label: '+20' }], mark: 2, label: 'Number line jumping +20 from 34 to 54' }],
      [1, 'Use the tape diagram to find 42 + 6. | *48 | 46 | 58', 'Add the ones: 2 + 6 = 8, so 40 + 8 = 48.', { type: 'tape-diagram', total: '?', parts: ['42', '6'], label: 'Tape diagram with parts 42 and 6' }],
      [2, 'Find 50 + 30 using the tape diagram. | 70 | 90 | *80', 'Five tens plus 3 tens equals 8 tens, or 80.', { type: 'tape-diagram', total: '?', parts: ['50', '30'], label: 'Tape diagram with parts 50 and 30' }],
      [2, 'Start at 27 on the number line. Jump +3 to make 30, then +5 more. What is 27 + 8? | 34 | *35 | 36', '27 + 3 = 30 and 30 + 5 = 35.', { type: 'number-line', ticks: ['27', '30', '35', '40'], jumps: [{ from: 0, to: 1, label: '+3' }, { from: 1, to: 2, label: '+5' }], mark: 2, label: 'Number line showing 27 plus 3 to 30 plus 5 to 35' }],
      [2, 'Find 63 − 20 by subtracting 2 tens. | *43 | 53 | 83', 'Taking 2 tens from 6 tens leaves 4 tens and 3 ones, or 43.', { type: 'number-line', ticks: ['33', '43', '53', '63'], jumps: [{ from: 3, to: 1, label: '−20' }], mark: 1, label: 'Number line jumping back 20 from 63 to 43' }]
    ]
  });

  /* ---- Grade 2: Illustrative Math–Aligned Unit Checkpoints (5 units × 5 = 25 items) ---- */
  addImCheckpoint({
    id: 'im-2-u1', codePrefix: 'IM.2.U1', grade: '2', unit: 'Unit 1',
    unitTitle: 'Adding & Subtracting Within 100',
    title: 'IM Grade 2 · Unit 1 Checkpoint: Add & Subtract Within 100',
    standard: 'CCSS.MATH.2.NBT.B.5', skill: 'Fluency adding and subtracting within 100', stemKey: 'add_sub_100',
    rows: [
      [1, 'Use the number line jumps to find 47 + 25. | 62 | *72 | 73 | 68', '47 + 20 = 67, then 67 + 5 = 72.', { type: 'number-line', ticks: ['47', '67', '72', '80'], jumps: [{ from: 0, to: 1, label: '+20' }, { from: 1, to: 2, label: '+5' }], mark: 2, label: 'Number line showing 47 plus 20 to 67 plus 5 to 72' }],
      [1, 'Look at the tape diagram with total 84 and part 38. What is 84 − 38? | *46 | 54 | 56 | 44', '84 − 30 = 54, then 54 − 8 = 46.', { type: 'tape-diagram', total: '84', parts: ['38', '?'], label: 'Tape diagram with total 84 and parts 38 and unknown' }],
      [2, 'A class read 29 pages on Monday and 36 pages on Tuesday. How many pages did they read in all? | 55 | 64 | *65 | 75', 'Add 30 + 36 = 66, then subtract 1 extra to get 65.', { type: 'tape-diagram', total: '?', parts: ['29', '36'], label: 'Tape diagram with parts 29 and 36' }],
      [2, 'Start at 91 and jump back 40, then back 7. What is 91 − 47? | 54 | 46 | 48 | *44', '91 − 40 = 51 and 51 − 7 = 44.', { type: 'number-line', ticks: ['40', '44', '51', '91'], jumps: [{ from: 3, to: 2, label: '−40' }, { from: 2, to: 1, label: '−7' }], mark: 1, label: 'Number line showing 91 minus 40 minus 7 equals 44' }],
      [3, 'To compute 63 − 28, Andre adds 2 to both numbers and computes 65 − 30. Why does this work? | Adding 2 changes the difference by 2 | *Shifting both numbers by +2 keeps the distance between them equal | You can only add to the larger number | It makes the answer 2 too big', 'On a number line, shifting both endpoints right by 2 preserves the distance of 35.', { type: 'number-line', ticks: ['28', '30', '63', '65'], jumps: [{ from: 0, to: 1, label: '+2' }, { from: 2, to: 3, label: '+2' }], label: 'Number line shifting 28 and 63 right by 2 to 30 and 65' }]
    ]
  });
  addImCheckpoint({
    id: 'im-2-u2', codePrefix: 'IM.2.U2', grade: '2', unit: 'Unit 2',
    unitTitle: 'Measuring Length in Centimeters & Inches',
    title: 'IM Grade 2 · Unit 2 Checkpoint: Measuring & Comparing Lengths',
    standard: 'CCSS.MATH.2.MD.A.1', skill: 'Measuring and comparing lengths in standard units', stemKey: 'measure_len',
    rows: [
      [1, 'A crayon starts at 0 cm and ends at 9 cm on the ruler. How long is the crayon? | 8 cm | *9 cm | 10 cm | 7 cm', 'Measuring from 0 to 9 gives a length of 9 centimeters.', { type: 'number-line', ticks: ['0', '3', '6', '9', '12'], jumps: [{ from: 0, to: 3, label: 'crayon' }], mark: 3, label: 'Centimeter ruler from 0 to 12 with crayon ending at 9 cm' }],
      [2, 'A ribbon starts at 4 cm and ends at 15 cm on a broken ruler. How long is the ribbon? | *11 cm | 15 cm | 19 cm | 10 cm', 'Find the distance from 4 to 15: 15 − 4 = 11 cm.', { type: 'number-line', ticks: ['4', '7', '10', '13', '15'], jumps: [{ from: 0, to: 4, label: 'ribbon' }], label: 'Ruler segment from 4 cm to 15 cm' }],
      [2, 'A blue strip is 32 cm long and a green strip is 19 cm long. How much longer is the blue strip? | 11 cm | 12 cm | *13 cm | 51 cm', 'Subtract 32 − 19 = 13 cm.', { type: 'tape-diagram', topLabel: 'Blue', parts: ['32 cm'], secondRow: { label: 'Green', parts: ['19 cm', '?'] }, label: 'Tape diagram comparing 32 cm and 19 cm' }],
      [2, 'Two boards of length 24 in and 18 in are laid end to end. What is their total length? | 32 in | 40 in | 44 in | *42 in', 'Add 24 + 18 = 42 inches.', { type: 'tape-diagram', total: '?', parts: ['24 in', '18 in'], label: 'Tape diagram joining 24 inches and 18 inches' }],
      [3, 'A desk is measured in both centimeters and inches. Why is the centimeter count larger than the inch count? | *A centimeter is shorter than an inch, so more centimeters fit along the desk | An inch is shorter than a centimeter | Centimeters only measure round objects | The desk grew longer during the second measure', 'Smaller units require a larger count to cover the same length.', { type: 'tape-diagram', topLabel: 'Inches', parts: ['1 in', '1 in'], secondRow: { label: 'cm', parts: ['1', '1', '1', '1', '1'] }, label: 'Visual showing more smaller centimeters fit in the same length as inches' }]
    ]
  });
  addImCheckpoint({
    id: 'im-2-u3', codePrefix: 'IM.2.U3', grade: '2', unit: 'Unit 3',
    unitTitle: 'Addition & Subtraction on the Number Line',
    title: 'IM Grade 2 · Unit 3 Checkpoint: Number Line Reasoning',
    standard: 'CCSS.MATH.2.MD.B.6', skill: 'Representing whole numbers and sums on a number line', stemKey: 'measure_len',
    rows: [
      [1, 'What number does the dot mark on this number line counted by 5s? | 15 | *20 | 25 | 30', 'Skip-count by 5s: 5, 10, 15, 20.', { type: 'number-line', ticks: ['0', '5', '10', '15', '?', '25', '30'], mark: 4, markLabel: '?', label: 'Number line counting by 5s with marker at 20' }],
      [2, 'Start at 35 and make one jump of +25 on the number line. Where do you land? | *60 | 55 | 65 | 50', '35 + 20 = 55 and 55 + 5 = 60.', { type: 'number-line', ticks: ['35', '45', '55', '60', '70'], jumps: [{ from: 0, to: 3, label: '+25' }], mark: 3, label: 'Number line jumping +25 from 35 to 60' }],
      [2, 'Which equation is represented by starting at 70 and jumping back 15 to 55? | 55 − 15 = 70 | 70 + 15 = 85 | *70 − 15 = 55 | 70 − 55 = 25', 'A backward jump of 15 from 70 models 70 − 15 = 55.', { type: 'number-line', ticks: ['45', '55', '65', '70', '75'], jumps: [{ from: 3, to: 1, label: '−15' }], mark: 1, label: 'Number line jumping back 15 from 70 to 55' }],
      [2, 'What number is halfway between 40 and 60 on the number line? | 45 | 55 | 48 | *50', 'Fifty is 10 units from 40 and 10 units from 60.', { type: 'number-line', ticks: ['40', '45', '?', '55', '60'], mark: 2, markLabel: '?', label: 'Number line from 40 to 60 with midpoint marked' }],
      [3, 'A frog jumps from 28 to 63 on a number line. How far did the frog jump? | 25 | *35 | 45 | 37', 'Jump +2 to 30, +30 to 60, and +3 to 63: 2 + 30 + 3 = 35.', { type: 'number-line', ticks: ['28', '30', '60', '63'], jumps: [{ from: 0, to: 1, label: '+2' }, { from: 1, to: 2, label: '+30' }, { from: 2, to: 3, label: '+3' }], label: 'Number line showing jumps from 28 to 63' }]
    ]
  });
  addImCheckpoint({
    id: 'im-2-u4', codePrefix: 'IM.2.U4', grade: '2', unit: 'Unit 4',
    unitTitle: 'Equal Groups, Rectangular Arrays & Even/Odd',
    title: 'IM Grade 2 · Unit 4 Checkpoint: Equal Groups & Arrays',
    standard: 'CCSS.MATH.2.OA.C.4', skill: 'Using rectangular arrays to write repeated addition', stemKey: 'arrays_groups',
    rows: [
      [1, 'Look at the array with 3 rows and 4 dots in each row. How many dots are there in all? | 7 | *12 | 14 | 16', 'Add 4 + 4 + 4 = 12 dots.', { type: 'array-grid', rows: 3, cols: 4, shaded: 12, mode: 'dots', rowLabel: '3 rows', colLabel: '4 in each row', label: 'Array of 3 rows of 4 dots' }],
      [1, 'Which repeated-addition equation matches this 4-by-5 tile array? | *5 + 5 + 5 + 5 = 20 | 4 + 5 = 9 | 5 + 5 + 5 = 15 | 4 + 4 + 4 + 4 = 16', 'There are 4 equal rows with 5 squares in each row.', { type: 'array-grid', rows: 4, cols: 5, shaded: 20, mode: 'squares', rowLabel: '4 rows', colLabel: '5 columns', label: 'Rectangular array of 4 rows and 5 columns' }],
      [2, 'This 2-by-7 array pairs every dot into two equal rows. Is 14 even or odd? | Odd, because 7 is odd | Odd, because there is a dot left over | *Even, because 14 splits into two equal groups of 7 | Neither even nor odd', 'Two equal rows of 7 show 7 + 7 = 14, so 14 is even.', { type: 'array-grid', rows: 2, cols: 7, shaded: 14, mode: 'dots', label: 'Array of 2 rows of 7 dots showing 14 is even' }],
      [2, 'A tray holds 5 rows of 3 muffins. How many muffins are on the tray? | 8 | 12 | 18 | *15', 'Count 3 + 3 + 3 + 3 + 3 = 15 muffins.', { type: 'array-grid', rows: 5, cols: 3, shaded: 15, mode: 'dots', rowLabel: '5 rows', colLabel: '3 columns', label: 'Array of 5 rows of 3 dots' }],
      [2, 'Look at the 3-by-5 array. Which column equation also finds the total of 15? | 5 + 5 + 5 + 5 + 5 | *3 + 3 + 3 + 3 + 3 | 3 + 5 + 3 + 5 | 5 + 3 + 3', 'Each of the 5 columns has 3 squares, giving five 3s.', { type: 'array-grid', rows: 3, cols: 5, shaded: 15, mode: 'squares', rowLabel: '3 rows', colLabel: '5 columns', label: '3 by 5 square grid showing 5 columns of 3' }]
    ]
  });
  addImCheckpoint({
    id: 'im-2-u5', codePrefix: 'IM.2.U5', grade: '2', unit: 'Unit 5',
    unitTitle: 'Money, Time & Two-Step Stories',
    title: 'IM Grade 2 · Unit 5 Checkpoint: Money & Word Problems',
    standard: 'CCSS.MATH.2.MD.C.8', skill: 'Solving money word problems with models', stemKey: 'money_word',
    rows: [
      [1, 'Jada has 2 quarters and 3 dimes. How many cents does she have? | 65¢ | *80¢ | 75¢ | 85¢', 'Two quarters = 50¢ and 3 dimes = 30¢; 50¢ + 30¢ = 80¢.', { type: 'tape-diagram', total: '?', parts: ['25¢', '25¢', '10¢', '10¢', '10¢'], label: 'Tape diagram showing two 25 cent and three 10 cent parts' }],
      [1, 'A notebook costs 45¢ and an eraser costs 25¢. How much do both cost together? | *70¢ | 60¢ | 65¢ | 75¢', 'Add 45¢ + 25¢ by combining 40 + 20 = 60 and 5 + 5 = 10 to get 70¢.', { type: 'tape-diagram', total: '?', parts: ['45¢', '25¢'], label: 'Tape diagram with 45 cents and 25 cents' }],
      [2, 'Diego starts with $1.00 (100¢) and buys a juice for 55¢. How much change should he get? | 35¢ | 55¢ | *45¢ | 40¢', 'Count up from 55¢: +5¢ to 60¢, then +40¢ to 100¢ gives 45¢.', { type: 'number-line', ticks: ['55¢', '60¢', '100¢'], jumps: [{ from: 0, to: 1, label: '+5¢' }, { from: 1, to: 2, label: '+40¢' }], label: 'Number line counting up from 55 cents to 100 cents' }],
      [2, 'A bookmark costs 28¢. Han pays with 2 quarters (50¢). How much change does he receive? | 18¢ | 24¢ | 32¢ | *22¢', 'Subtract 28¢ from 50¢: 50 − 20 = 30, then 30 − 8 = 22¢.', { type: 'tape-diagram', total: '50¢', parts: ['28¢', '?'], label: 'Tape diagram with total 50 cents and parts 28 cents and unknown' }],
      [3, 'Kiran has 35¢. He earns 40¢ and then spends 30¢. How much money does he have now? | 55¢ | *45¢ | 35¢ | 25¢', 'First 35¢ + 40¢ = 75¢, then 75¢ − 30¢ = 45¢.', { type: 'number-line', ticks: ['35¢', '45¢', '75¢'], jumps: [{ from: 0, to: 2, label: '+40¢' }, { from: 2, to: 1, label: '−30¢' }], mark: 1, label: 'Number line jumping +40 cents from 35 to 75 then minus 30 to 45 cents' }]
    ]
  });

  /* ---- Grade 3: Illustrative Math–Aligned Unit Checkpoints (6 units × 5 = 30 items) ---- */
  addImCheckpoint({
    id: 'im-3-u1', codePrefix: 'IM.3.U1', grade: '3', unit: 'Unit 1',
    unitTitle: 'Introducing Multiplication with Arrays & Equal Groups',
    title: 'IM Grade 3 · Unit 1 Checkpoint: Multiplication Arrays',
    standard: 'CCSS.MATH.3.OA.A.1', skill: 'Interpreting products using arrays and equal groups', stemKey: 'mult_div',
    rows: [
      [1, 'Look at the array of 4 rows with 6 dots in each row. Which product equals the total? | 4 × 5 = 20 | *4 × 6 = 24 | 4 × 7 = 28 | 6 × 6 = 36', 'Four rows of 6 dots represent 4 × 6 = 24.', { type: 'array-grid', rows: 4, cols: 6, shaded: 24, mode: 'dots', rowLabel: '4 rows', colLabel: '6 in each row', label: 'Array of 4 rows of 6 dots' }],
      [1, 'A garden has 5 rows of 7 tomato plants. How many plants are in the garden? | *35 | 30 | 40 | 12', 'Count 5 groups of 7: 5 × 7 = 35.', { type: 'array-grid', rows: 5, cols: 7, shaded: 35, mode: 'dots', rowLabel: '5 rows', colLabel: '7 columns', label: 'Array of 5 rows of 7 dots' }],
      [2, 'Which tape diagram total matches 6 equal groups of 4? | 18 | 20 | *24 | 28', 'Six boxes of 4 equal 6 × 4 = 24.', { type: 'tape-diagram', total: '?', parts: ['4', '4', '4', '4', '4', '4'], label: 'Tape diagram showing 6 equal groups of 4' }],
      [2, 'Tyler breaks a 6 × 7 array into (5 × 7) + (1 × 7). What is 6 × 7? | 36 | 40 | 49 | *42', 'Add the two partial products: 35 + 7 = 42.', { type: 'area-model', rows: ['5', '1'], cols: ['7'], cells: [['35'], ['7']], label: 'Area model splitting 6 by 7 into 5 by 7 and 1 by 7' }],
      [3, 'Why do a 3 × 8 array and an 8 × 3 array have the same number of dots? | Adding 3 and 8 gives 11 | *Rotating the array swaps rows and columns without changing the total of 24 | Both numbers are even | Eight is double 4', 'Turning the rectangle 90 degrees shows the commutative property: 3 × 8 = 8 × 3 = 24.', { type: 'array-grid', rows: 3, cols: 8, shaded: 24, mode: 'dots', rowLabel: '3 rows', colLabel: '8 columns', label: '3 by 8 dot array showing 24 dots' }]
    ]
  });
  addImCheckpoint({
    id: 'im-3-u2', codePrefix: 'IM.3.U2', grade: '3', unit: 'Unit 2',
    unitTitle: 'Area & Multiplication (Tiling & Area Models)',
    title: 'IM Grade 3 · Unit 2 Checkpoint: Area & Area Models',
    standard: 'CCSS.MATH.3.MD.C.7', skill: 'Relating area to multiplication and addition', stemKey: 'area_perim',
    rows: [
      [1, 'A rectangle is tiled with 4 rows of 8 unit squares. What is its area? | 24 sq units | *32 sq units | 36 sq units | 12 sq units', 'Multiply 4 × 8 = 32 square units.', { type: 'array-grid', rows: 4, cols: 8, shaded: 32, mode: 'squares', rowLabel: '4 units', colLabel: '8 units', label: '4 by 8 tiled rectangle of 32 unit squares' }],
      [2, 'Use the area model splitting 7 × 14 into 7 × 10 and 7 × 4. What is the total area? | *98 | 84 | 94 | 108', '70 + 28 = 98 square units.', { type: 'area-model', rows: ['7'], cols: ['10', '4'], cells: [['70', '28']], label: 'Area model for 7 times 14 split into 70 and 28' }],
      [2, 'What is the missing partial area in this model for 6 × 13? | 12 | 15 | *18 | 24', 'Multiply 6 × 3 = 18.', { type: 'area-model', rows: ['6'], cols: ['10', '3'], cells: [['60', '?']], highlight: [0, 1], label: 'Area model for 6 times 13 with 60 and unknown 6 times 3' }],
      [2, 'A hallway floor is made of two joined rectangles: 5 m by 6 m and 5 m by 3 m. What is the total area? | 30 m² | 35 m² | 40 m² | *45 m²', 'Add the two areas: 30 + 15 = 45 m².', { type: 'area-model', rows: ['5 m'], cols: ['6 m', '3 m'], cells: [['30 m²', '15 m²']], label: 'Two joined rectangular areas of 30 and 15 square meters' }],
      [3, 'Which expression shows how to find the area of an 8-by-9 rectangle by splitting 9 into 5 + 4? | (8 × 5) + 4 | *(8 × 5) + (8 × 4) | (8 + 5) × (8 + 4) | (8 × 9) + (8 × 4)', 'The distributive property multiplies 8 by both parts: 40 + 32 = 72.', { type: 'area-model', rows: ['8'], cols: ['5', '4'], cells: [['8 × 5', '8 × 4']], label: 'Area model illustrating 8 times quantity 5 plus 4' }]
    ]
  });
  addImCheckpoint({
    id: 'im-3-u3', codePrefix: 'IM.3.U3', grade: '3', unit: 'Unit 3',
    unitTitle: 'Relating Multiplication & Division',
    title: 'IM Grade 3 · Unit 3 Checkpoint: Multiplication & Division',
    standard: 'CCSS.MATH.3.OA.A.3', skill: 'Relating multiplication and division with tape diagrams', stemKey: 'mult_div',
    rows: [
      [1, 'The tape diagram splits 36 equally into 4 parts. What is the value of each part? | 8 | *9 | 7 | 6', '36 ÷ 4 = 9 because 4 × 9 = 36.', { type: 'tape-diagram', total: '36', parts: ['?', '?', '?', '?'], label: 'Tape diagram splitting 36 into 4 equal unknown parts' }],
      [1, 'A coach puts 42 cones into rows of 6. How many rows are there? | *7 | 6 | 8 | 9', 'Divide 42 cones by 6 per row: 42 ÷ 6 = 7 rows.', { type: 'array-grid', rows: 7, cols: 6, shaded: 42, mode: 'dots', colLabel: '6 in each row', label: 'Array of 7 rows of 6 dots totaling 42' }],
      [2, 'Which multiplication equation helps solve 56 ÷ 8 = ? | 8 × 6 = 48 | 8 × 8 = 64 | *8 × ? = 56 | 56 × 8 = ?', 'Finding the missing factor in 8 × ? = 56 gives 7.', { type: 'tape-diagram', total: '56', parts: ['8', '8', '8', '8', '8', '8', '8'], label: 'Tape diagram of 56 split into groups of 8' }],
      [2, 'A ribbon is 45 cm long and cut into 5 equal pieces. How long is each piece? | 7 cm | 8 cm | 10 cm | *9 cm', '45 ÷ 5 = 9 cm per piece.', { type: 'tape-diagram', total: '45 cm', parts: ['?', '?', '?', '?', '?'], label: 'Tape diagram splitting 45 cm into 5 equal pieces' }],
      [3, 'If 9 × 4 = 36, which division statement must also be true? | 36 ÷ 6 = 4 | *36 ÷ 9 = 4 | 9 ÷ 4 = 36 | 36 ÷ 4 = 8', 'Division is the inverse of multiplication: 36 ÷ 9 = 4.', { type: 'area-model', rows: ['4'], cols: ['9'], cells: [['36']], label: 'Area model showing 4 times 9 equals 36' }]
    ]
  });
  addImCheckpoint({
    id: 'im-3-u4', codePrefix: 'IM.3.U4', grade: '3', unit: 'Unit 4',
    unitTitle: 'Fractions as Numbers & Fraction Strips',
    title: 'IM Grade 3 · Unit 4 Checkpoint: Fractions as Numbers',
    standard: 'CCSS.MATH.3.NF.A.1', skill: 'Understanding unit and non-unit fractions', stemKey: 'fractions_model',
    rows: [
      [1, 'Look at the fraction strip divided into 4 equal parts with 3 parts shaded. What fraction is shaded? | 1/4 | *3/4 | 3/1 | 4/3', 'Three of the 4 equal parts are shaded, which is 3/4.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 3, label: '?' }], label: 'Fraction strip split into 4 equal parts with 3 shaded' }],
      [1, 'A strip is partitioned into 6 equal parts with 1 part shaded. What unit fraction is shaded? | *1/6 | 1/5 | 5/6 | 6/1', 'One of 6 equal parts represents the unit fraction 1/6.', { type: 'fraction-strip', strips: [{ denom: 6, shaded: 1, label: '?' }], label: 'Fraction strip split into 6 equal parts with 1 shaded' }],
      [2, 'How many 1/8 pieces are shaded in this fraction strip showing 5/8? | 3 | 8 | *5 | 13', 'The numerator 5 tells how many 1/8 unit fractions are shaded.', { type: 'fraction-strip', strips: [{ denom: 8, shaded: 5, label: '5/8' }], label: 'Fraction strip showing 5 eighths shaded' }],
      [2, 'Look at the strip showing 4/4 shaded. What whole number equals 4/4? | 4 | 0 | 2 | *1', 'All 4 fourths fill 1 complete whole strip.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 4, label: '4/4' }], label: 'Fraction strip with all 4 fourths shaded' }],
      [3, 'A strip of 3/3 and a strip of 6/6 are the same length. What do both fractions equal? | 3 | *1 whole | 6 | 1/2', 'Any fraction whose numerator and denominator match (nonzero) equals 1 whole.', { type: 'fraction-strip', strips: [{ denom: 3, shaded: 3, label: '3/3' }, { denom: 6, shaded: 6, label: '6/6' }], label: 'Aligned strips showing 3/3 and 6/6 equal 1 whole' }]
    ]
  });
  addImCheckpoint({
    id: 'im-3-u5', codePrefix: 'IM.3.U5', grade: '3', unit: 'Unit 5',
    unitTitle: 'Fractions on the Number Line & Equivalence',
    title: 'IM Grade 3 · Unit 5 Checkpoint: Fractions on Number Lines',
    standard: 'CCSS.MATH.3.NF.A.3', skill: 'Locating and comparing equivalent fractions on number lines', stemKey: 'equiv_frac',
    rows: [
      [1, 'The number line from 0 to 1 is partitioned into 4 equal intervals. What fraction is marked by the dot? | 1/4 | *3/4 | 2/4 | 3/3', 'Count three fourths to the right from 0 to reach 3/4.', { type: 'number-line', ticks: ['0', '1/4', '2/4', '?', '1'], mark: 3, markLabel: '?', label: 'Number line from 0 to 1 split into fourths with marker at 3/4' }],
      [1, 'Look at the two aligned fraction strips. Which fraction is equivalent to 2/3? | *4/6 | 3/6 | 2/6 | 5/6', 'Four sixths aligns exactly with two thirds of the same whole.', { type: 'fraction-strip', strips: [{ denom: 3, shaded: 2, label: '2/3' }, { denom: 6, shaded: 4, label: '?' }], label: 'Aligned strips comparing 2/3 and 4/6' }],
      [2, 'Compare 2/4 and 2/6 using the aligned strips. Which statement is true? | 2/4 < 2/6 | 2/4 = 2/6 | *2/4 > 2/6 | They cannot be compared', 'Fourths are larger pieces than sixths, so 2 fourths is greater than 2 sixths.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 2, label: '2/4' }, { denom: 6, shaded: 2, label: '2/6' }], label: 'Aligned strips comparing 2/4 and 2/6' }],
      [2, 'On a number line marked in thirds, what fraction sits at the whole number 1? | 1/3 | 2/3 | 4/3 | *3/3', 'Three jumps of 1/3 reach 1, so 3/3 = 1.', { type: 'number-line', ticks: ['0', '1/3', '2/3', '?', '4/3'], mark: 3, markLabel: '1', label: 'Number line in thirds marking 1 at 3/3' }],
      [3, 'Look at the aligned strips for 3/4 and 6/8. Why are they equivalent? | *Each fourth is split into 2 eighths, so 3 fourths equals 6 eighths | 6 is larger than 3 | Both have even numbers | Eighths are larger than fourths', 'Splitting every fourth into 2 equal pieces doubles both the shaded parts and total parts.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 3, label: '3/4' }, { denom: 8, shaded: 6, label: '6/8' }], label: 'Aligned fraction strips showing 3/4 equals 6/8' }]
    ]
  });
  addImCheckpoint({
    id: 'im-3-u6', codePrefix: 'IM.3.U6', grade: '3', unit: 'Unit 6',
    unitTitle: 'Perimeter, Area & Two-Step Problems',
    title: 'IM Grade 3 · Unit 6 Checkpoint: Perimeter & Two-Step Problems',
    standard: 'CCSS.MATH.3.MD.D.8', skill: 'Solving perimeter and area problems', stemKey: 'area_perim',
    rows: [
      [1, 'Find the perimeter of this 7 cm by 4 cm rectangle. | 11 cm | *22 cm | 28 cm | 18 cm', 'Add all four sides: 7 + 4 + 7 + 4 = 22 cm.', { type: 'area-model', rows: ['4 cm'], cols: ['7 cm'], cells: [['Perimeter = ?']], label: 'Rectangle measuring 7 cm by 4 cm' }],
      [2, 'A square has a perimeter of 24 inches. How long is each side? | *6 in | 4 in | 8 in | 12 in', 'Divide 24 inches equally among 4 sides: 24 ÷ 4 = 6 inches.', { type: 'tape-diagram', total: '24 in', parts: ['?', '?', '?', '?'], label: 'Tape diagram dividing 24 inches into 4 equal square sides' }],
      [2, 'A rectangle has area 24 sq ft and width 4 ft. What is its length? | 5 ft | 8 ft | *6 ft | 20 ft', 'Since 4 × 6 = 24, the length is 6 ft.', { type: 'area-model', rows: ['4 ft'], cols: ['?'], cells: [['24 sq ft']], label: 'Rectangle with width 4 ft and area 24 sq ft' }],
      [2, 'Two rectangles both have area 12 sq units: a 2 × 6 rectangle and a 3 × 4 rectangle. Which has the greater perimeter? | 3 × 4 (perimeter 14) | Both have perimeter 12 | Both have perimeter 16 | *2 × 6 (perimeter 16)', 'The 2 × 6 rectangle has perimeter 16, whereas 3 × 4 has perimeter 14.', { type: 'area-model', rows: ['2'], cols: ['6'], cells: [['12 sq u']], footer: 'Compare with 3 × 4 (12 sq u)', label: '2 by 6 rectangle compared with 3 by 4 rectangle' }],
      [3, 'Elena buys 3 packs of 8 stickers and gives 5 stickers away. How many stickers does she have left? | 16 | *19 | 24 | 29', 'First 3 × 8 = 24 stickers, then 24 − 5 = 19 stickers left.', { type: 'tape-diagram', total: '24', parts: ['5', '?'], label: 'Tape diagram showing 24 total with 5 given away and unknown left' }]
    ]
  });

  /* ---- Grade 4: Illustrative Math–Aligned Unit Checkpoints (6 units × 5 = 30 items) ---- */
  addImCheckpoint({
    id: 'im-4-u1', codePrefix: 'IM.4.U1', grade: '4', unit: 'Unit 1',
    unitTitle: 'Factors, Multiples & Multiplicative Comparison',
    title: 'IM Grade 4 · Unit 1 Checkpoint: Multiplicative Comparison',
    standard: 'CCSS.MATH.4.OA.A.2', skill: 'Multiplicative comparisons with tape diagrams', stemKey: 'mult_div',
    rows: [
      [1, 'Look at the comparison tape diagram: Mia read 6 books, and Sam read 4 times as many. How many books did Sam read? | 10 | *24 | 18 | 28', 'Four groups of 6 equal 4 × 6 = 24 books.', { type: 'tape-diagram', topLabel: 'Mia', parts: ['6'], secondRow: { label: 'Sam', parts: ['6', '6', '6', '6'] }, label: 'Tape diagram showing Mia with 6 and Sam with four 6s' }],
      [2, 'A pine tree is 35 feet tall, which is 5 times as tall as a bush. How tall is the bush? | *7 ft | 5 ft | 30 ft | 40 ft', 'Divide 35 by 5 to find 7 feet.', { type: 'tape-diagram', total: '35 ft', topLabel: 'Tree', parts: ['?', '?', '?', '?', '?'], label: 'Tape diagram splitting 35 ft into 5 equal parts' }],
      [2, 'Which number is a factor pair of 28? | 3 and 9 | 5 and 6 | *4 and 7 | 6 and 4', '4 × 7 = 28, forming a 4-by-7 rectangular array.', { type: 'array-grid', rows: 4, cols: 7, shaded: 28, mode: 'squares', rowLabel: '4', colLabel: '7', label: '4 by 7 array illustrating factor pair of 28' }],
      [2, 'A ribbon is 9 inches long. Another ribbon is 3 times as long. How long is the longer ribbon? | 12 in | 18 in | 36 in | *27 in', 'Multiply 3 × 9 = 27 inches.', { type: 'tape-diagram', topLabel: 'Short', parts: ['9 in'], secondRow: { label: 'Long', parts: ['9 in', '9 in', '9 in'] }, label: 'Tape diagram showing 9 in and three 9 in segments' }],
      [3, 'Which number below is prime (only one rectangular array, 1 by itself)? | 15 | *13 | 21 | 27', '13 has only two factors, 1 and 13; 15, 21, and 27 are composite.', { type: 'array-grid', rows: 1, cols: 10, shaded: 10, mode: 'squares', colLabel: '1 × p only', label: 'Single row rectangle representing a prime number' }]
    ]
  });
  addImCheckpoint({
    id: 'im-4-u2', codePrefix: 'IM.4.U2', grade: '4', unit: 'Unit 2',
    unitTitle: 'Equivalent Fractions & Comparing Fractions',
    title: 'IM Grade 4 · Unit 2 Checkpoint: Equivalent & Comparing Fractions',
    standard: 'CCSS.MATH.4.NF.A.1', skill: 'Generating and comparing equivalent fractions', stemKey: 'equiv_frac',
    rows: [
      [1, 'Look at the aligned fraction strips. Which fraction is equivalent to 3/5? | 5/10 | *6/10 | 4/10 | 7/10', 'Multiply numerator and denominator by 2: (3 × 2)/(5 × 2) = 6/10.', { type: 'fraction-strip', strips: [{ denom: 5, shaded: 3, label: '3/5' }, { denom: 10, shaded: 6, label: '?' }], label: 'Aligned strips comparing 3/5 and 6/10' }],
      [2, 'Compare 3/4 and 5/8 using the aligned fraction strips. Which is greater? | *3/4 | 5/8 | They are equal | Cannot tell', '3/4 equals 6/8, which is 1/8 greater than 5/8.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 3, label: '3/4' }, { denom: 8, shaded: 5, label: '5/8' }], label: 'Aligned strips comparing 3/4 and 5/8' }],
      [2, 'Which fraction is equivalent to 4/6 in simplest form? | 1/3 | 3/4 | *2/3 | 3/2', 'Divide numerator and denominator by 2: 4/6 = 2/3.', { type: 'fraction-strip', strips: [{ denom: 6, shaded: 4, label: '4/6' }, { denom: 3, shaded: 2, label: '?' }], label: 'Aligned strips showing 4/6 equals 2/3' }],
      [2, 'Use the benchmark 1/2 on the number line. Which fraction is greater than 1/2? | 3/8 | 2/6 | 4/10 | *5/8', 'Half of 8 is 4, so 5/8 is greater than 4/8 = 1/2.', { type: 'number-line', ticks: ['0', '3/8', '1/2', '5/8', '1'], mark: 3, markLabel: '5/8', label: 'Number line with benchmark 1/2 and 5/8 to its right' }],
      [3, 'Which equation shows how to create a fraction equivalent to 2/3 using twelfths? | *(2 × 4)/(3 × 4) = 8/12 | (2 + 4)/(3 + 4) = 6/7 | (2 × 3)/(3 × 4) = 6/12 | (2 × 4)/(3 × 3) = 8/9', 'Multiplying both numerator and denominator by 4 partitions each third into 4 twelfths.', { type: 'fraction-strip', strips: [{ denom: 3, shaded: 2, label: '2/3' }, { denom: 12, shaded: 8, label: '8/12' }], label: 'Aligned strips showing 2/3 equals 8/12' }]
    ]
  });
  addImCheckpoint({
    id: 'im-4-u3', codePrefix: 'IM.4.U3', grade: '4', unit: 'Unit 3',
    unitTitle: 'Adding & Subtracting Fractions with Like Denominators',
    title: 'IM Grade 4 · Unit 3 Checkpoint: Like-Denominator Fractions',
    standard: 'CCSS.MATH.4.NF.B.3', skill: 'Adding, subtracting, and decomposing fractions', stemKey: 'frac_ops',
    rows: [
      [1, 'Look at the fraction strip with 2/8 dark and 3/8 light shaded. What is 2/8 + 3/8? | 5/16 | *5/8 | 6/8 | 1/8', 'Add the numerators while keeping the same eighth-size parts: 5/8.', { type: 'fraction-strip', strips: [{ denom: 8, shaded: 2, shaded2: 3, label: '?' }], label: 'Fraction strip showing 2/8 plus 3/8' }],
      [1, 'Use the number line jump from 7/6 back 2/6. What is 7/6 − 2/6? | *5/6 | 5/0 | 9/6 | 4/6', 'Subtract 2 sixths from 7 sixths to get 5/6.', { type: 'number-line', ticks: ['0', '3/6', '5/6', '7/6', '8/6'], jumps: [{ from: 3, to: 2, label: '−2/6' }], mark: 2, label: 'Number line jumping back 2/6 from 7/6 to 5/6' }],
      [2, 'What is 3/5 + 4/5 written as a mixed number? | 7/10 | 1 1/5 | *1 2/5 | 2 2/5', '3/5 + 4/5 = 7/5 = 5/5 + 2/5 = 1 2/5.', { type: 'fraction-strip', strips: [{ denom: 5, shaded: 3, shaded2: 2, label: '5/5 = 1' }, { denom: 5, shaded: 0, shaded2: 2, label: '2/5' }], label: 'Two fifths strips showing 3/5 plus 4/5 equals 1 and 2/5' }],
      [2, 'A pitcher holds 2 1/4 cups of juice. Priya pours out 3/4 cup. How much juice remains? | 2 2/4 cups | 1 3/4 cups | 1 1/4 cups | *1 2/4 cups', 'Rewrite 2 1/4 as 1 5/4, then subtract 3/4 to get 1 2/4 cups.', { type: 'number-line', ticks: ['1', '1 2/4', '2', '2 1/4'], jumps: [{ from: 3, to: 1, label: '−3/4' }], mark: 1, label: 'Number line subtracting 3/4 from 2 and 1/4' }],
      [2, 'Which decomposition equals 5/6? | 2/6 + 2/6 | *2/6 + 2/6 + 1/6 | 3/6 + 3/6 | 1/3 + 1/3', 'Add the numerators: 2 + 2 + 1 = 5 sixths.', { type: 'fraction-strip', strips: [{ denom: 6, shaded: 4, shaded2: 1, label: '5/6' }], label: 'Fraction strip decomposing 5/6 into 4/6 and 1/6' }]
    ]
  });
  addImCheckpoint({
    id: 'im-4-u4', codePrefix: 'IM.4.U4', grade: '4', unit: 'Unit 4',
    unitTitle: 'Multi-Digit Multiplication with Area Models',
    title: 'IM Grade 4 · Unit 4 Checkpoint: Multi-Digit Area Models',
    standard: 'CCSS.MATH.4.NBT.B.5', skill: 'Multiplying multi-digit numbers with area models', stemKey: 'multi_digit',
    rows: [
      [1, 'Use the area model to find 23 × 14. Add the four partial products. | 292 | *322 | 312 | 282', '200 + 80 + 30 + 12 = 322.', { type: 'area-model', rows: ['20', '3'], cols: ['10', '4'], cells: [['200', '80'], ['30', '12']], label: 'Area model for 23 times 14 showing 200, 80, 30, and 12' }],
      [1, 'What partial product belongs in the highlighted box for 46 × 8? | *320 | 32 | 48 | 360', 'Multiply 40 × 8 = 320.', { type: 'area-model', rows: ['8'], cols: ['40', '6'], cells: [['?', '48']], highlight: [0, 0], label: 'Area model for 8 times 46 with unknown 8 times 40' }],
      [2, 'Use the area model to compute 35 × 26. | 780 | 810 | *910 | 890', '600 + 180 + 100 + 30 = 910.', { type: 'area-model', rows: ['30', '5'], cols: ['20', '6'], cells: [['600', '180'], ['100', '30']], label: 'Area model for 35 times 26 showing 600, 180, 100, and 30' }],
      [2, 'What is 418 × 6 using the area model? | 2,408 | 2,468 | 2,548 | *2,508', '2,400 + 60 + 48 = 2,508.', { type: 'area-model', rows: ['6'], cols: ['400', '10', '8'], cells: [['2,400', '60', '48']], label: 'Area model for 6 times 418 showing 2400, 60, and 48' }],
      [3, 'In an area model for 54 × 32, a student writes 150 for 50 × 30. What is the correct partial product? | 150 | *1,500 | 15,000 | 530', '5 tens × 3 tens = 15 hundreds = 1,500.', { type: 'area-model', rows: ['50', '4'], cols: ['30', '2'], cells: [['?', '100'], ['120', '8']], highlight: [0, 0], label: 'Area model for 54 times 32 highlighting 50 times 30' }]
    ]
  });
  addImCheckpoint({
    id: 'im-4-u5', codePrefix: 'IM.4.U5', grade: '4', unit: 'Unit 5',
    unitTitle: 'Multi-Digit Division & Area/Perimeter',
    title: 'IM Grade 4 · Unit 5 Checkpoint: Partial-Quotient Division',
    standard: 'CCSS.MATH.4.NBT.B.6', skill: 'Dividing multi-digit numbers with area models', stemKey: 'multi_digit',
    rows: [
      [1, 'Use the area model to find 168 ÷ 4. | 32 | *42 | 44 | 48', '160 ÷ 4 = 40 and 8 ÷ 4 = 2, so 40 + 2 = 42.', { type: 'area-model', rows: ['4'], cols: ['40', '2'], cells: [['160', '8']], footer: 'Total area = 168', label: 'Division area model for 168 divided by 4' }],
      [2, 'Find the missing top side length for 245 ÷ 5 using the area model. | *9 | 5 | 7 | 11', 'Since 200 ÷ 5 = 40 and 45 ÷ 5 = 9, the missing part is 9 (total 49).', { type: 'area-model', rows: ['5'], cols: ['40', '?'], cells: [['200', '45']], highlight: [0, 1], label: 'Division area model for 245 divided by 5' }],
      [2, 'A school packs 192 books equally into 6 crates. How many books go in each crate? | 28 | 30 | *32 | 36', '180 ÷ 6 = 30 and 12 ÷ 6 = 2, giving 32 books.', { type: 'area-model', rows: ['6'], cols: ['30', '2'], cells: [['180', '12']], label: 'Division area model for 192 divided by 6' }],
      [2, 'A rectangular garden has area 135 sq ft and width 5 ft. What is its length? | 25 ft | 26 ft | 29 ft | *27 ft', '100 ÷ 5 = 20 and 35 ÷ 5 = 7, so 20 + 7 = 27 ft.', { type: 'area-model', rows: ['5 ft'], cols: ['20 ft', '?'], cells: [['100', '35']], label: 'Garden area model splitting 135 into 100 and 35' }],
      [3, 'A teacher shares 53 markers equally among 4 tables. How many markers are left over as a remainder? | 0 | *1 | 2 | 3', '4 × 13 = 52, leaving 53 − 52 = 1 marker left over.', { type: 'tape-diagram', total: '53', parts: ['13', '13', '13', '13', '?'], label: 'Tape diagram showing four 13s and remainder out of 53' }]
    ]
  });
  addImCheckpoint({
    id: 'im-4-u6', codePrefix: 'IM.4.U6', grade: '4', unit: 'Unit 6',
    unitTitle: 'Angles & Additive Angle Measurement',
    title: 'IM Grade 4 · Unit 6 Checkpoint: Additive Angle Measures',
    standard: 'CCSS.MATH.4.MD.C.7', skill: 'Finding unknown angle measures by adding and subtracting', stemKey: 'angles_measure',
    rows: [
      [1, 'Two adjacent angles form a 90° right angle. One angle measures 35°. What is the other angle? | 45° | *55° | 65° | 125°', 'Subtract from 90°: 90° − 35° = 55°.', { type: 'tape-diagram', total: '90° (right angle)', parts: ['35°', '?'], label: 'Additive angle tape diagram for 90 degrees minus 35 degrees' }],
      [1, 'Two angles form a 180° straight angle. One measures 115°. What is the missing angle? | *65° | 75° | 55° | 85°', 'Subtract from 180°: 180° − 115° = 65°.', { type: 'tape-diagram', total: '180° (straight angle)', parts: ['115°', '?'], label: 'Additive angle tape diagram for 180 degrees minus 115 degrees' }],
      [2, 'Three angles meet to make a 180° straight line: 45°, 60°, and an unknown angle. What is the unknown angle? | 65° | 85° | *75° | 95°', '45° + 60° = 105°, and 180° − 105° = 75°.', { type: 'tape-diagram', total: '180°', parts: ['45°', '60°', '?'], label: 'Tape diagram splitting 180 degrees into 45, 60, and unknown' }],
      [2, 'A ray splits a 132° angle into two angles. One is 48°. What is the other angle? | 74° | 82° | 94° | *84°', 'Subtract the known angle from the whole: 132° − 48° = 84°.', { type: 'tape-diagram', total: '132°', parts: ['48°', '?'], label: 'Tape diagram splitting 132 degrees into 48 and unknown' }],
      [3, 'A full circle measures 360°. If a wheel turns through 4 equal right angles, how many degrees is each turn? | 45° | *90° | 120° | 180°', '360° ÷ 4 = 90° per right-angle turn.', { type: 'number-line', ticks: ['0°', '90°', '180°', '270°', '360°'], jumps: [{ from: 0, to: 1, label: '1/4 turn' }], mark: 1, label: 'Degree scale from 0 to 360 showing 90 degree quarter turn' }]
    ]
  });

  /* ---- Grade 5: Illustrative Math–Aligned Unit Checkpoints (5 units × 5 = 25 items) ---- */
  addImCheckpoint({
    id: 'im-5-u1', codePrefix: 'IM.5.U1', grade: '5', unit: 'Unit 1',
    unitTitle: 'Finding Volume of Rectangular Prisms',
    title: 'IM Grade 5 · Unit 1 Checkpoint: Volume of Rectangular Prisms',
    standard: 'CCSS.MATH.5.MD.C.5', skill: 'Computing volume using layer and base-area models', stemKey: 'volume_prism',
    rows: [
      [1, 'The bottom layer of a rectangular prism is a 4-by-5 grid of unit cubes. If the prism has 3 layers, what is its volume? | 45 cu units | *60 cu units | 20 cu units | 12 cu units', 'One layer has 4 × 5 = 20 cubes, and 3 layers give 20 × 3 = 60 cubic units.', { type: 'array-grid', rows: 4, cols: 5, shaded: 20, mode: 'squares', rowLabel: '4 units', colLabel: '5 units (× 3 layers)', label: 'Base layer of 4 by 5 unit squares repeated for 3 layers' }],
      [1, 'A prism has base area 24 cm² and height 5 cm. What is its volume? | *120 cm³ | 96 cm³ | 100 cm³ | 29 cm³', 'Multiply base area by height: 24 × 5 = 120 cm³.', { type: 'area-model', rows: ['5 cm'], cols: ['20', '4'], cells: [['100', '20']], footer: 'Base area 24 cm² × height 5 cm', label: 'Area model computing 24 times 5 for prism volume' }],
      [2, 'A storage bin has volume 144 cu ft and 4 equal layers. What is the area of its base? | 28 sq ft | 32 sq ft | *36 sq ft | 40 sq ft', 'Divide 144 by 4 layers to find 36 square feet.', { type: 'tape-diagram', total: '144 cu ft', parts: ['?', '?', '?', '?'], label: 'Tape diagram splitting 144 cubic feet into 4 equal layers' }],
      [2, 'Two prisms are stacked with no overlap: Prism A is 5 × 3 × 2 cm and Prism B is 4 × 3 × 2 cm. What is the total volume? | 42 cm³ | 48 cm³ | 60 cm³ | *54 cm³', 'Prism A is 30 cm³ and Prism B is 24 cm³; 30 + 24 = 54 cm³.', { type: 'tape-diagram', total: '?', parts: ['30 cm³', '24 cm³'], label: 'Tape diagram combining volumes 30 and 24 cubic centimeters' }],
      [3, 'A prism is 6 in long, 4 in wide, and 5 in tall. Which expression does NOT find its volume? | (6 × 4) × 5 | 24 × 5 | *6 + 4 + 5 | 6 × (4 × 5)', 'Volume multiplies the three dimensions (120 cu in); adding gives 15.', { type: 'area-model', rows: ['4 in'], cols: ['6 in'], cells: [['24 sq in']], footer: 'Height = 5 in', label: 'Base 6 by 4 inches with height 5 inches' }]
    ]
  });
  addImCheckpoint({
    id: 'im-5-u2', codePrefix: 'IM.5.U2', grade: '5', unit: 'Unit 2',
    unitTitle: 'Fractions as Division & Fraction Multiplication',
    title: 'IM Grade 5 · Unit 2 Checkpoint: Multiplying Fractions',
    standard: 'CCSS.MATH.5.NF.B.4', skill: 'Multiplying fractions using area models', stemKey: 'frac_ops',
    rows: [
      [1, 'Look at the area model showing 1/2 of 3/4 shaded. What is 1/2 × 3/4? | 4/6 | *3/8 | 3/4 | 2/8', 'Multiply numerators and denominators: (1 × 3)/(2 × 4) = 3/8.', { type: 'area-model', rows: ['1/2', '1/2'], cols: ['3/4', '1/4'], cells: [['3/8', '1/8'], ['3/8', '1/8']], highlight: [0, 0], label: 'Fraction area model highlighting 1/2 by 3/4 equals 3/8' }],
      [1, 'Three granola bars are shared equally among 4 friends. How much does each friend get? | *3/4 bar | 4/3 bars | 1/4 bar | 1/3 bar', '3 ÷ 4 = 3/4 of a bar each.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 3, label: '3 ÷ 4 = ?' }], label: 'Fraction strip showing 3 divided by 4 equals 3/4' }],
      [2, 'A rectangle has side lengths 2/3 meter and 4/5 meter. What is its area? | 6/8 m² | 6/15 m² | *8/15 m² | 8/8 m²', '(2 × 4)/(3 × 5) = 8/15 square meter.', { type: 'area-model', rows: ['2/3'], cols: ['4/5'], cells: [['?']], label: 'Rectangle with side lengths 2/3 meter and 4/5 meter' }],
      [2, 'Find 4 × 2/3 using the tape diagram of four 2/3 segments. | 6/3 | 8/12 | 2 1/3 | *2 2/3', '4 × 2/3 = 8/3 = 2 2/3.', { type: 'tape-diagram', total: '?', parts: ['2/3', '2/3', '2/3', '2/3'], label: 'Tape diagram showing four groups of 2/3' }],
      [3, 'Without calculating, how does 5 × (3/4) compare to 5? | Greater than 5 | Equal to 5 | *Less than 5, because 3/4 is less than 1 | Less than 1', 'Multiplying a positive number by a fraction less than 1 scales it down.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 4, label: '1 × 5 = 5' }, { denom: 4, shaded: 3, label: '3/4 × 5' }], label: 'Fraction strips comparing 1 whole to 3/4' }]
    ]
  });
  addImCheckpoint({
    id: 'im-5-u3', codePrefix: 'IM.5.U3', grade: '5', unit: 'Unit 3',
    unitTitle: 'Adding & Subtracting Fractions with Unlike Denominators',
    title: 'IM Grade 5 · Unit 3 Checkpoint: Unlike-Denominator Fractions',
    standard: 'CCSS.MATH.5.NF.A.2', skill: 'Adding and subtracting fractions with unlike denominators', stemKey: 'frac_ops',
    rows: [
      [1, 'Use the aligned fraction strips to find 1/2 + 1/4. | 2/6 | *3/4 | 2/4 | 1/6', 'Rewrite 1/2 as 2/4, then add 2/4 + 1/4 = 3/4.', { type: 'fraction-strip', strips: [{ denom: 2, shaded: 1, label: '1/2' }, { denom: 4, shaded: 2, shaded2: 1, label: '2/4 + 1/4' }], label: 'Fraction strips showing 1/2 plus 1/4 equals 3/4' }],
      [1, 'Find 5/6 − 1/3 using equivalent sixths. | *3/6 (or 1/2) | 4/3 | 4/6 | 2/6', '1/3 = 2/6, and 5/6 − 2/6 = 3/6 = 1/2.', { type: 'fraction-strip', strips: [{ denom: 6, shaded: 5, label: '5/6' }, { denom: 6, shaded: 2, label: '1/3 = 2/6' }], label: 'Fraction strips comparing 5/6 and 1/3 as 2/6' }],
      [2, 'Compute 2/3 + 1/4 using a common denominator of 12. | 3/7 | 9/12 | *11/12 | 10/12', '2/3 = 8/12 and 1/4 = 3/12; 8/12 + 3/12 = 11/12.', { type: 'fraction-strip', strips: [{ denom: 12, shaded: 8, shaded2: 3, label: '8/12 + 3/12' }], label: 'Twelfths strip showing 8/12 plus 3/12 equals 11/12' }],
      [2, 'A hiker walks 3/4 mile and then 2/5 mile. What is the total distance? | 5/9 mi | 1 1/20 mi | 19/20 mi | *1 3/20 mi', '15/20 + 8/20 = 23/20 = 1 3/20 miles.', { type: 'number-line', ticks: ['0', '3/4', '1', '1 3/20'], jumps: [{ from: 0, to: 1, label: '+15/20' }, { from: 1, to: 3, label: '+8/20' }], mark: 3, label: 'Number line adding 15/20 and 8/20 to reach 1 and 3/20' }],
      [3, 'A cook has 1 1/2 cups of flour and uses 5/6 cup. How much flour is left? | 1 1/6 cups | *4/6 cup (2/3 cup) | 5/6 cup | 1/2 cup', '1 1/2 = 9/6; 9/6 − 5/6 = 4/6 = 2/3 cup.', { type: 'number-line', ticks: ['0', '4/6', '1', '9/6'], jumps: [{ from: 3, to: 1, label: '−5/6' }], mark: 1, label: 'Number line subtracting 5/6 from 9/6 to reach 4/6' }]
    ]
  });
  addImCheckpoint({
    id: 'im-5-u4', codePrefix: 'IM.5.U4', grade: '5', unit: 'Unit 4',
    unitTitle: 'Decimal Grids & Place Value to Thousandths',
    title: 'IM Grade 5 · Unit 4 Checkpoint: Decimal Grids & Place Value',
    standard: 'CCSS.MATH.5.NBT.A.3', skill: 'Reading, writing, and comparing decimals on hundredths grids', stemKey: 'decimal_grid',
    rows: [
      [1, 'Look at the 10-by-10 hundredths grid with 34 squares shaded. What decimal is represented? | 3.4 | *0.34 | 0.034 | 34.0', '34 out of 100 equal squares represent 34 hundredths, or 0.34.', { type: 'array-grid', rows: 10, cols: 10, shaded: 34, mode: 'hundredths', colLabel: '1 whole = 100 hundredths', label: '10 by 10 hundredths grid with 34 squares shaded' }],
      [1, 'The hundredths grid has 60 shaded squares. Which decimal is equivalent to 0.60? | *0.6 | 0.06 | 6.0 | 0.006', 'Six full rows of 10 equal 6 tenths, so 0.60 = 0.6.', { type: 'array-grid', rows: 10, cols: 10, shaded: 60, mode: 'hundredths', colLabel: '60 hundredths = 6 tenths', label: '10 by 10 decimal grid with 60 hundredths shaded' }],
      [2, 'Which comparison of 0.42 and 0.409 is correct? | 0.42 < 0.409 | 0.42 = 0.409 | *0.42 > 0.409 | 0.409 > 0.45', 'Write 0.42 as 0.420. Since 420 thousandths > 409 thousandths, 0.42 > 0.409.', { type: 'number-line', ticks: ['0.40', '0.409', '0.41', '0.42', '0.43'], mark: 3, markLabel: '0.42', label: 'Number line from 0.40 to 0.43 comparing 0.409 and 0.42' }],
      [2, 'What is 0.25 + 0.38 shown on the hundredths grid (25 dark + 38 light squares)? | 0.53 | 0.61 | 0.73 | *0.63', '25 hundredths + 38 hundredths = 63 hundredths = 0.63.', { type: 'array-grid', rows: 10, cols: 10, shaded: 25, shaded2: 38, mode: 'hundredths', colLabel: '0.25 + 0.38', label: 'Hundredths grid with 25 dark and 38 light squares totaling 63' }],
      [3, 'Round 4.683 to the nearest tenth using the number line between 4.6 and 4.7. | 4.6 | *4.7 | 4.68 | 5.0', '4.683 is 0.083 past 4.6 and only 0.017 away from 4.7.', { type: 'number-line', ticks: ['4.60', '4.65', '4.683', '4.70'], mark: 2, markLabel: '4.683', label: 'Number line between 4.60 and 4.70 with 4.683 near 4.70' }]
    ]
  });
  addImCheckpoint({
    id: 'im-5-u5', codePrefix: 'IM.5.U5', grade: '5', unit: 'Unit 5',
    unitTitle: 'Decimal Operations & Area Models',
    title: 'IM Grade 5 · Unit 5 Checkpoint: Decimal Operations',
    standard: 'CCSS.MATH.5.NBT.B.7', skill: 'Adding, subtracting, multiplying, and dividing decimals', stemKey: 'decimal_grid',
    rows: [
      [1, 'Use the area model to multiply 3 × 2.4. | 6.2 | *7.2 | 6.4 | 7.4', '3 × 2 = 6 and 3 × 0.4 = 1.2; 6 + 1.2 = 7.2.', { type: 'area-model', rows: ['3'], cols: ['2', '0.4'], cells: [['6', '1.2']], label: 'Area model for 3 times 2.4 showing 6 and 1.2' }],
      [1, 'Use the tape diagram to find 5.4 − 1.8. | *3.6 | 4.6 | 3.4 | 4.2', '5.4 − 1 = 4.4, then 4.4 − 0.8 = 3.6.', { type: 'tape-diagram', total: '5.4', parts: ['1.8', '?'], label: 'Tape diagram with total 5.4 and parts 1.8 and unknown' }],
      [2, 'Use the area model to compute 1.5 × 2.2. | 2.7 | 3.1 | *3.3 | 3.5', '2 + 0.2 + 1 + 0.1 = 3.3.', { type: 'area-model', rows: ['1', '0.5'], cols: ['2', '0.2'], cells: [['2', '0.2'], ['1', '0.1']], label: 'Area model for 1.5 times 2.2 showing 2, 0.2, 1, and 0.1' }],
      [2, 'Four identical water bottles weigh 3.6 kg in total. How much does 1 bottle weigh? | 0.8 kg | 0.95 kg | 1.2 kg | *0.9 kg', '36 tenths ÷ 4 = 9 tenths = 0.9 kg.', { type: 'tape-diagram', total: '3.6 kg', parts: ['?', '?', '?', '?'], label: 'Tape diagram splitting 3.6 kg into 4 equal parts' }],
      [3, 'A student calculates 0.4 × 0.3 and writes 1.2. Using the hundredths grid, what is the actual product? | 0.7 | *0.12 | 0.012 | 1.20', '4 tenths of 3 tenths covers 12 hundredths squares, which is 0.12.', { type: 'array-grid', rows: 10, cols: 10, shaded: 12, mode: 'hundredths', colLabel: '0.4 × 0.3 = 12 hundredths', label: 'Hundredths grid shading 12 squares for 0.4 times 0.3' }]
    ]
  });

  /* ============================================================================
     Grades 6–8 Illustrative Mathematics (IM) Checkpoints (18 sets × 5 = 90 items)
     - Grade 6 (6 sets): Area & Surface Area, Ratios & Unit Rates, Dividing Fractions,
       Expressions & Equations, Rational Numbers & Coordinate Plane, Data Sets & Distributions
     - Grade 7 (6 sets): Scale Drawings, Proportional Relationships, Circles & Area,
       Rational Number Arithmetic, Expressions/Equations/Inequalities, Probability & Sampling
     - Grade 8 (6 sets): Rigid Transformations & Congruence, Dilations & Similarity,
       Linear Relationships & Slope, Linear Equations & Systems, Functions & Volume,
       Pythagorean Theorem & Associations
     ============================================================================ */

  /* ---- Grade 6: IM Checkpoints (6 units × 5 = 30 items) ---- */
  addImCheckpoint({
    id: 'im-6-u1', codePrefix: 'IM.6.U1', collection: 'im-68', grade: '6', unit: 'Unit 1',
    unitTitle: 'Area & Surface Area',
    title: 'IM Grade 6 · Unit 1 Checkpoint: Area & Surface Area',
    standard: 'CCSS.MATH.6.G.A.1', skill: 'Finding area of polygons and surface area using nets', stemKey: 'area_surface',
    rows: [
      [1, 'A parallelogram has base 9 cm, perpendicular height 6 cm, and slanted side 7 cm. What is its area? | 30 cm² | *54 cm² | 63 cm² | 27 cm²', 'Multiply the base by the perpendicular height, not the slanted side: 9 × 6 = 54 cm².', { type: 'coordinate-grid', minX: 0, maxX: 12, minY: 0, maxY: 8, stepX: 2, stepY: 2, polygons: [{ pts: [[1, 1], [10, 1], [12, 7], [3, 7]], label: 'b = 9 cm' }], lines: [{ x1: 3, y1: 7, x2: 3, y2: 1, dashed: true, color: '#b45309', label: 'h = 6' }], label: 'Parallelogram on grid with base 9 cm and perpendicular height 6 cm' }, 'CCSS.MATH.6.G.A.1'],
      [1, 'A right triangle has base 8 m and height 5 m. What is its area? | *20 m² | 40 m² | 13 m² | 26 m²', 'A triangle has half the area of the matching rectangle: ½ × 8 × 5 = 20 m².', { type: 'right-triangle', legA: '5 m', legB: '8 m', footer: 'Area = ½ × base × height', label: 'Right triangle with base 8 m and height 5 m' }, 'CCSS.MATH.6.G.A.1'],
      [2, 'A composite figure joins a 6 cm by 4 cm rectangle and a triangle with base 6 cm and height 3 cm. What is its total area? | 27 cm² | 42 cm² | *33 cm² | 18 cm²', 'Rectangle area is 6 × 4 = 24 cm² and triangle area is ½ × 6 × 3 = 9 cm²; 24 + 9 = 33 cm².', { type: 'area-model', rows: ['4 cm', '3 cm (tri)'], cols: ['6 cm'], cells: [['24 cm²'], ['½(6)(3) = ?']], highlight: [1, 0], label: 'Composite figure decomposing a 6 by 4 rectangle and 6 by 3 triangle' }, 'CCSS.MATH.6.G.A.1'],
      [2, 'A cube has edge length 4 in. Using its 6-square net, what is its total surface area? | 24 in² | 64 in² | 48 in² | *96 in²', 'Each square face has area 4 × 4 = 16 in², and 6 faces give 6 × 16 = 96 in².', { type: 'array-grid', rows: 2, cols: 3, shaded: 6, mode: 'squares', colLabel: '6 square faces (4 in × 4 in each)', label: 'Six square faces of a 4 inch cube net' }, 'CCSS.MATH.6.G.A.4'],
      [3, 'A rectangular prism measures 5 cm by 3 cm by 2 cm. What is its total surface area? | 30 cm² | *62 cm² | 31 cm² | 52 cm²', 'Add the three face-pair areas and double: 2 × (15 + 10 + 6) = 2 × 31 = 62 cm².', { type: 'area-model', rows: ['2 pairs'], cols: ['5 × 3', '5 × 2', '3 × 2'], cells: [['15', '10', '6']], footer: 'Surface area = 2 × (15 + 10 + 6)', label: 'Surface area model of a 5 by 3 by 2 rectangular prism' }, 'CCSS.MATH.6.G.A.4']
    ]
  });
  addImCheckpoint({
    id: 'im-6-u2', codePrefix: 'IM.6.U2', collection: 'im-68', grade: '6', unit: 'Unit 2',
    unitTitle: 'Ratios & Unit Rates',
    title: 'IM Grade 6 · Unit 2 Checkpoint: Ratios & Unit Rates',
    standard: 'CCSS.MATH.6.RP.A.3', skill: 'Reasoning with ratio tape diagrams, unit rates, and percentages', stemKey: 'ratios_rates',
    rows: [
      [1, 'A ratio tape diagram shows 3 parts red paint to 4 parts yellow paint. If 12 cups of red paint are used, how many cups of yellow paint are needed? | 9 cups | 12 cups | *16 cups | 13 cups', 'Each of the 3 red parts equals 12 ÷ 3 = 4 cups, so 4 yellow parts equal 4 × 4 = 16 cups.', { type: 'tape-diagram', topLabel: 'Red (12)', parts: ['4', '4', '4'], secondRow: { label: 'Yellow', parts: ['?', '?', '?', '?'] }, label: 'Ratio tape diagram comparing 3 parts red to 4 parts yellow' }, 'CCSS.MATH.6.RP.A.1'],
      [1, 'A cyclist rides 45 miles in 3 hours at a constant speed. What is the unit rate in miles per hour? | 12 mph | 18 mph | 42 mph | *15 mph', 'Divide total miles by hours: 45 ÷ 3 = 15 miles per hour.', { type: 'tape-diagram', total: '45 miles in 3 hours', parts: ['1 hr: ?', '1 hr: ?', '1 hr: ?'], label: 'Tape diagram splitting 45 miles into 3 equal hours' }, 'CCSS.MATH.6.RP.A.2'],
      [2, 'A trail mix recipe uses 5 cups of oats for every 2 cups of raisins. How many cups of raisins go with 15 cups of oats? | *6 cups | 5 cups | 10 cups | 12 cups', 'Fifteen cups of oats is 3 batches (15 ÷ 5 = 3), so multiply 2 × 3 = 6 cups of raisins.', { type: 'tape-diagram', topLabel: 'Oats (15)', parts: ['3', '3', '3', '3', '3'], secondRow: { label: 'Raisins', parts: ['?', '?'], widthRatio: 0.4 }, label: 'Ratio tape diagram for 5 parts oats and 2 parts raisins' }, 'CCSS.MATH.6.RP.A.3'],
      [2, 'In a class of 25 students, 60% bring a reusable bottle. How many students bring a reusable bottle? | 10 students | *15 students | 18 students | 20 students', '60% equals 3/5; one fifth of 25 is 5, so 3/5 of 25 is 3 × 5 = 15 students.', { type: 'fraction-strip', strips: [{ denom: 5, shaded: 3, label: '60% = 3/5 of 25' }], label: 'Fraction strip showing 60 percent as 3 fifths of 25' }, 'CCSS.MATH.6.RP.A.3'],
      [3, 'Store A sells 4 granola bars for $5.00, and Store B sells 6 granola bars for $7.20. Which store has the lower price per bar? | Store A ($1.00/bar) | Store A ($1.20/bar) | *Store B ($1.20 vs $1.25) | Both cost $1.25/bar', 'Store A is $5.00 ÷ 4 = $1.25 per bar, while Store B is $7.20 ÷ 6 = $1.20 per bar.', { type: 'tape-diagram', topLabel: 'A ($5.00)', parts: ['?', '?', '?', '?'], secondRow: { label: 'B ($7.20)', parts: ['?', '?', '?', '?', '?', '?'] }, label: 'Unit price tape diagrams comparing 4 for 5 dollars and 6 for 7 dollars 20 cents' }, 'CCSS.MATH.6.RP.A.3']
    ]
  });
  addImCheckpoint({
    id: 'im-6-u3', codePrefix: 'IM.6.U3', collection: 'im-68', grade: '6', unit: 'Unit 3',
    unitTitle: 'Dividing Fractions',
    title: 'IM Grade 6 · Unit 3 Checkpoint: Dividing Fractions',
    standard: 'CCSS.MATH.6.NS.A.1', skill: 'Interpreting and computing quotients of fractions', stemKey: 'div_fractions',
    rows: [
      [1, 'Use the fraction strips to find how many 1/4-cup scoops fit in 3/2 cups of flour: (3/2) ÷ (1/4). | *6 | 3/8 | 3 | 8', 'Three halves equal 6 fourths, so six 1/4-cup scoops fit in 3/2 cups.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 4, label: '1 = 4/4' }, { denom: 4, shaded: 2, label: '1/2 = 2/4' }], label: 'Fraction strips showing 3 halves equals 6 fourths' }, 'CCSS.MATH.6.NS.A.1'],
      [1, 'Use the aligned fraction strips to evaluate (2/3) ÷ (1/6). | 1/9 | *4 | 2 | 12', 'Two thirds equal 4 sixths, so (2/3) ÷ (1/6) = (2/3) × 6 = 4.', { type: 'fraction-strip', strips: [{ denom: 3, shaded: 2, label: '2/3' }, { denom: 6, shaded: 4, label: '4 sixths' }], label: 'Aligned fraction strips showing 2 thirds equals 4 sixths' }, 'CCSS.MATH.6.NS.A.1'],
      [2, 'A baker has 3/4 pound of butter and uses 3/8 pound per batch of scones. How many batches can she make? | 1/2 batch | 9/32 batch | 4 batches | *2 batches', 'Rewrite 3/4 as 6/8; two groups of 3/8 make 6/8, so 2 batches.', { type: 'fraction-strip', strips: [{ denom: 8, shaded: 3, shaded2: 3, label: '3/4 = 6/8' }], label: 'Eighths strip splitting 6 eighths into two groups of 3 eighths' }, 'CCSS.MATH.6.NS.A.1'],
      [2, 'A rectangular tile has area 5/6 sq ft and width 2/3 ft. What is its length? | 10/18 ft | 4/5 ft | *5/4 ft | 3/2 ft', 'Divide area by width: (5/6) ÷ (2/3) = (5/6) × (3/2) = 15/12 = 5/4 ft.', { type: 'area-model', rows: ['2/3 ft'], cols: ['? ft'], cells: [['Area = 5/6 sq ft']], highlight: [0, 0], label: 'Area model with area 5 sixths square feet and width 2 thirds foot' }, 'CCSS.MATH.6.NS.A.1'],
      [3, 'Compute (4/5) ÷ (2/3) in simplest form. | *6/5 | 8/15 | 5/6 | 2/3', 'Multiply by the reciprocal of 2/3: (4/5) × (3/2) = 12/10 = 6/5.', { type: 'number-line', ticks: ['0', '2/3', '4/5', '1'], mark: 2, markLabel: '4/5', label: 'Number line comparing 2 thirds and 4 fifths between 0 and 1' }, 'CCSS.MATH.6.NS.A.1']
    ]
  });
  addImCheckpoint({
    id: 'im-6-u4', codePrefix: 'IM.6.U4', collection: 'im-68', grade: '6', unit: 'Unit 4',
    unitTitle: 'Expressions & Equations',
    title: 'IM Grade 6 · Unit 4 Checkpoint: Expressions & Equations',
    standard: 'CCSS.MATH.6.EE.A.3', skill: 'Evaluating expressions, applying distributive property, and solving equations', stemKey: 'expr_eq',
    rows: [
      [1, 'Evaluate the expression 3x² − 4 when x = 5. | 26 | 221 | 67 | *71', 'Compute the exponent first: 5² = 25, then 3 × 25 = 75, and 75 − 4 = 71.', { type: 'tape-diagram', total: '3(5²) − 4', parts: ['25', '25', '25', '−4'], label: 'Tape diagram showing three 25s minus 4' }, 'CCSS.MATH.6.EE.A.2'],
      [1, 'Use the area model to write an expression equivalent to 4(2x + 3). | 8x + 3 | 6x + 7 | *8x + 12 | 2x + 12', 'Distribute 4 to both terms: 4(2x) + 4(3) = 8x + 12.', { type: 'area-model', rows: ['4'], cols: ['2x', '3'], cells: [['8x', '?']], highlight: [0, 1], label: 'Distributive area model for 4 times quantity 2x plus 3' }, 'CCSS.MATH.6.EE.A.3'],
      [2, 'Look at the tape diagram showing four equal x-bars totaling 36. Solve 4x = 36. | x = 32 | *x = 9 | x = 40 | x = 144', 'Divide both sides by 4 equal groups: 36 ÷ 4 = 9.', { type: 'tape-diagram', total: '36', parts: ['x', 'x', 'x', 'x'], label: 'Tape diagram with four equal x parts totaling 36' }, 'CCSS.MATH.6.EE.B.7'],
      [2, 'Use the tape diagram to solve x + 14.5 = 23.2. | *x = 8.7 | x = 9.7 | x = 37.7 | x = 8.3', 'Subtract 14.5 from 23.2: 23.2 − 14.5 = 8.7.', { type: 'tape-diagram', total: '23.2', parts: ['x', '14.5'], label: 'Tape diagram with total 23.2 and parts x and 14.5' }, 'CCSS.MATH.6.EE.B.7'],
      [3, 'Factor 18y + 24 using the greatest common factor shown in the area model. | 3(6y + 24) | 2(9y + 24) | 6(3y + 18) | *6(3y + 4)', 'Since GCF(18, 24) = 6, divide both terms by 6 to obtain 6(3y + 4).', { type: 'area-model', rows: ['6'], cols: ['3y', '?'], cells: [['18y', '24']], highlight: [0, 1], label: 'Factoring area model with common factor 6 and cells 18y and 24' }, 'CCSS.MATH.6.EE.A.3']
    ]
  });
  addImCheckpoint({
    id: 'im-6-u5', codePrefix: 'IM.6.U5', collection: 'im-68', grade: '6', unit: 'Unit 5',
    unitTitle: 'Rational Numbers & Coordinate Plane',
    title: 'IM Grade 6 · Unit 5 Checkpoint: Rational Numbers & Coordinate Plane',
    standard: 'CCSS.MATH.6.NS.C.6', skill: 'Ordering rational numbers and graphing on all four quadrants', stemKey: 'coord_plane',
    rows: [
      [1, 'Which quadrant on the coordinate plane contains the point P(−3, 4)? | Quadrant I | *Quadrant II | Quadrant III | Quadrant IV', 'A negative x-coordinate and positive y-coordinate lie in Quadrant II (upper left).', { type: 'coordinate-grid', minX: -5, maxX: 5, minY: -5, maxY: 5, stepX: 1, stepY: 1, points: [{ x: -3, y: 4, label: 'P(−3,4)' }], label: 'Four-quadrant coordinate grid plotting point P at negative 3 comma 4' }, 'CCSS.MATH.6.NS.C.6'],
      [1, 'Which inequality correctly compares −4.5 and −2.5 on the number line? | −4.5 > −2.5 | −4.5 = −2.5 | −2.5 < −4.5 | *−4.5 < −2.5', 'Because −4.5 is farther left on the number line than −2.5, −4.5 < −2.5.', { type: 'number-line', ticks: ['−5', '−4.5', '−3', '−2.5', '−1', '0'], mark: 1, markLabel: '−4.5', label: 'Number line from negative 5 to 0 marking negative 4.5' }, 'CCSS.MATH.6.NS.C.7'],
      [2, 'A diver is at −18 m and a seagull is at +12 m relative to sea level. How much greater is the absolute value of −18 than the absolute value of 12? | *6 | −6 | 30 | −30', 'Absolute value measures distance from 0: the distance of −18 is 18 and of 12 is 12, so 18 − 12 = 6.', { type: 'number-line', ticks: ['−18', '−12', '−6', '0', '6', '12'], mark: 0, markLabel: 'Diver', label: 'Number line comparing elevations negative 18 and positive 12' }, 'CCSS.MATH.6.NS.C.7'],
      [2, 'Point A(2, −3) is reflected across the y-axis. What are the coordinates of its image A’? | (2, 3) | (−2, 3) | *(−2, −3) | (−3, 2)', 'Reflecting across the y-axis negates the x-coordinate and keeps y the same: (−2, −3).', { type: 'coordinate-grid', minX: -5, maxX: 5, minY: -5, maxY: 5, stepX: 1, stepY: 1, points: [{ x: 2, y: -3, label: 'A(2,−3)' }, { x: -2, y: -3, label: "A'(?,?)", color: '#b45309' }], label: 'Coordinate grid showing A at 2 comma negative 3 reflected across y-axis' }, 'CCSS.MATH.6.NS.C.6'],
      [2, 'What is the vertical distance between points M(−4, 5) and N(−4, −3) on the coordinate plane? | 2 units | *8 units | −8 units | 7 units', 'Both share x = −4; add distances to the x-axis: |5| + |−3| = 5 + 3 = 8 units.', { type: 'coordinate-grid', minX: -6, maxX: 2, minY: -4, maxY: 6, stepX: 2, stepY: 2, points: [{ x: -4, y: 5, label: 'M(−4,5)' }, { x: -4, y: -3, label: 'N(−4,−3)' }], lines: [{ x1: -4, y1: 5, x2: -4, y2: -3, color: '#b45309' }], label: 'Vertical segment on grid between M at negative 4 comma 5 and N at negative 4 comma negative 3' }, 'CCSS.MATH.6.NS.C.8']
    ]
  });
  addImCheckpoint({
    id: 'im-6-u6', codePrefix: 'IM.6.U6', collection: 'im-68', grade: '6', unit: 'Unit 6',
    unitTitle: 'Data Sets & Distributions',
    title: 'IM Grade 6 · Unit 6 Checkpoint: Data Sets & Distributions',
    standard: 'CCSS.MATH.6.SP.B.5', skill: 'Summarizing numerical distributions with box plots, mean, median, IQR, and MAD', stemKey: 'data_dist',
    rows: [
      [1, 'Look at the box plot with min 4, Q1 = 8, median = 12, Q3 = 18, and max = 22. What is the interquartile range (IQR)? | *10 | 18 | 12 | 6', 'Subtract Q1 from Q3 to find the middle 50% spread: 18 − 8 = 10.', { type: 'box-plot', scaleMin: 0, scaleMax: 24, min: 4, q1: 8, med: 12, q3: 18, max: 22, ticks: ['0', '4', '8', '12', '16', '20', '24'], label: 'Box plot with min 4, Q1 8, median 12, Q3 18, max 22' }, 'CCSS.MATH.6.SP.B.4'],
      [1, 'Find the mean of the five quiz scores: 6, 8, 10, 12, 14. | 8 | 12 | *10 | 50', 'Add all five scores (50) and divide by 5 to get a mean of 10.', { type: 'number-line', ticks: ['6', '8', '10', '12', '14'], mark: 2, markLabel: 'Mean', label: 'Symmetric number line for quiz scores 6, 8, 10, 12, and 14' }, 'CCSS.MATH.6.SP.B.5'],
      [2, 'What is the median of the ordered data set: 5, 7, 9, 13, 16, 20? | 9 | 13 | 12 | *11', 'With 6 values, average the two middle numbers 9 and 13: (9 + 13) ÷ 2 = 11.', { type: 'number-line', ticks: ['5', '7', '9', '13', '16', '20'], mark: 2, markLabel: 'Middle pair', label: 'Ordered values 5, 7, 9, 13, 16, 20 highlighting middle pair' }, 'CCSS.MATH.6.SP.B.5'],
      [2, 'For the data values 4, 6, 8, 10 (mean = 7), what is the mean absolute deviation (MAD)? | 1.5 | *2 | 3 | 7', 'Distances from 7 are 3, 1, 1, 3; their mean is (3 + 1 + 1 + 3) ÷ 4 = 2.', { type: 'number-line', ticks: ['4', '6', '7', '8', '10'], mark: 2, markLabel: 'Mean = 7', label: 'Number line showing data points 4, 6, 8, 10 around mean 7' }, 'CCSS.MATH.6.SP.B.5'],
      [3, 'A data set of neighborhood home prices has one extremely high outlier. Which measure of center is least affected by that outlier? | *Median | Mean | Range | Sum', 'The median depends on middle position rather than extreme values, so it resists outliers.', { type: 'box-plot', scaleMin: 0, scaleMax: 50, min: 10, q1: 14, med: 18, q3: 22, max: 48, ticks: ['0', '10', '20', '30', '40', '50'], footer: 'Right-skewed distribution with high outlier', label: 'Right-skewed box plot with high maximum outlier at 48' }, 'CCSS.MATH.6.SP.A.2']
    ]
  });

  /* ---- Grade 7: IM Checkpoints (6 units × 5 = 30 items) ---- */
  addImCheckpoint({
    id: 'im-7-u1', codePrefix: 'IM.7.U1', collection: 'im-68', grade: '7', unit: 'Unit 1',
    unitTitle: 'Scale Drawings',
    title: 'IM Grade 7 · Unit 1 Checkpoint: Scale Drawings',
    standard: 'CCSS.MATH.7.G.A.1', skill: 'Computing actual lengths, scale factors, and scaled areas', stemKey: 'scale_draw',
    rows: [
      [1, 'A 3 cm by 5 cm rectangle is enlarged by a scale factor of 4. What are the dimensions of the scaled copy? | 7 cm by 9 cm | 6 cm by 10 cm | *12 cm by 20 cm | 12 cm by 5 cm', 'Multiply both side lengths by 4: 3 × 4 = 12 cm and 5 × 4 = 20 cm.', { type: 'scale-figure', shape: 'rect', orig: { label: 'Original', dims: ['5 cm', '3 cm'] }, scaled: { label: 'Copy (×4)', dims: ['? cm', '? cm'] }, arrowLabel: '× 4', label: 'Scale drawing enlarging a 3 cm by 5 cm rectangle by factor 4' }, 'CCSS.MATH.7.G.A.1'],
      [1, 'On a blueprint, the scale is 1 inch = 8 feet. A hallway measures 4.5 inches on the drawing. What is its actual length? | *36 ft | 12.5 ft | 32 ft | 40 ft', 'Multiply drawing length by 8 feet per inch: 4.5 × 8 = 36 feet.', { type: 'scale-figure', shape: 'rect', orig: { label: 'Blueprint', dims: ['4.5 in', '1 in'] }, scaled: { label: 'Actual', dims: ['? ft', '8 ft'] }, arrowLabel: '1 in → 8 ft', label: 'Blueprint scale diagram converting 4.5 inches to actual feet' }, 'CCSS.MATH.7.G.A.1'],
      [2, 'A triangle has side lengths 6 cm, 8 cm, and 10 cm. A scaled copy has longest side 15 cm. What is the scale factor? | 0.5 | *1.5 | 2.0 | 5.0', 'Divide the scaled side by the matching original side: 15 ÷ 10 = 1.5.', { type: 'scale-figure', shape: 'triangle', orig: { label: 'Original', dims: ['10 cm', '6 cm'] }, scaled: { label: 'Scaled Copy', dims: ['15 cm', '? cm'] }, arrowLabel: '× k', label: 'Original triangle with longest side 10 cm scaled to 15 cm' }, 'CCSS.MATH.7.G.A.1'],
      [2, 'A 2 m by 3 m garden bed is scaled up by a factor of 3. How many times greater is the new area than the original area? | 3 times | 6 times | 12 times | *9 times', 'Scaling both dimensions by 3 scales area by 3² = 9 (54 m² vs 6 m²).', { type: 'scale-figure', shape: 'rect', orig: { label: 'Area = 6 m²', dims: ['3 m', '2 m'] }, scaled: { label: 'Area = ? m²', dims: ['9 m', '6 m'] }, arrowLabel: '× 3', label: 'Rectangle scaled by factor 3 comparing original area 6 to new area 54' }, 'CCSS.MATH.7.G.A.1'],
      [3, 'A map uses the scale 2 cm to 5 km. Two towns are 35 km apart. How far apart are they on the map? | 7 cm | 10 cm | *14 cm | 17.5 cm', 'There are 35 ÷ 5 = 7 groups of 5 km, and each group is 2 cm on the map: 7 × 2 = 14 cm.', { type: 'tape-diagram', topLabel: 'Map (cm)', parts: ['2', '2', '2', '2', '2', '2', '2'], secondRow: { label: 'Real (km)', parts: ['5', '5', '5', '5', '5', '5', '5'] }, label: 'Ratio tape diagram mapping seven 5 km segments to seven 2 cm segments' }, 'CCSS.MATH.7.G.A.1']
    ]
  });
  addImCheckpoint({
    id: 'im-7-u2', codePrefix: 'IM.7.U2', collection: 'im-68', grade: '7', unit: 'Unit 2',
    unitTitle: 'Proportional Relationships',
    title: 'IM Grade 7 · Unit 2 Checkpoint: Proportional Relationships',
    standard: 'CCSS.MATH.7.RP.A.2', skill: 'Finding constants of proportionality, complex unit rates, and percent change', stemKey: 'prop_rel',
    rows: [
      [1, 'A line representing a proportional relationship passes through (0, 0) and (4, 14). What is the constant of proportionality k? | 2.5 | 4 | 10 | *3.5', 'Divide y by x at any nonzero point on the line: k = 14 ÷ 4 = 3.5.', { type: 'coordinate-grid', minX: 0, maxX: 6, minY: 0, maxY: 16, stepX: 1, stepY: 4, points: [{ x: 0, y: 0, label: '(0,0)' }, { x: 4, y: 14, label: '(4,14)' }], lines: [{ x1: 0, y1: 0, x2: 4, y2: 14 }], label: 'Proportional graph passing through origin and point 4 comma 14' }, 'CCSS.MATH.7.RP.A.2'],
      [1, 'A faucet fills 3/4 gallon in 1/2 minute. What is the unit rate in gallons per minute? | 0.375 gal/min | *1.5 gal/min | 1.25 gal/min | 2.0 gal/min', 'Two half-minutes make 1 full minute: (3/4) ÷ (1/2) = 3/2 = 1.5 gallons per minute.', { type: 'fraction-strip', strips: [{ denom: 4, shaded: 3, label: '3/4 gal in ½ min' }, { denom: 4, shaded: 3, label: '3/4 gal in ½ min' }], label: 'Two 3 fourths strips representing 1 full minute of flow' }, 'CCSS.MATH.7.RP.A.1'],
      [2, 'The graph passes through (0, 0), (2, 9), (4, 18), and (6, 27). Which equation models y in terms of x? | y = x + 7 | y = 9x | *y = 4.5x | y = 2x + 5', 'Every pair has constant ratio y/x = 9/2 = 4.5, giving y = 4.5x.', { type: 'coordinate-grid', minX: 0, maxX: 8, minY: 0, maxY: 30, stepX: 2, stepY: 5, points: [{ x: 2, y: 9, label: '(2,9)' }, { x: 4, y: 18, label: '(4,18)' }, { x: 6, y: 27, label: '(6,27)' }], lines: [{ x1: 0, y1: 0, x2: 6, y2: 27 }], label: 'Proportional line through 2 comma 9, 4 comma 18, and 6 comma 27' }, 'CCSS.MATH.7.RP.A.2'],
      [2, 'A jacket originally costs $80 and is marked down by 25%. What is the sale price before tax? | *$60 | $55 | $20 | $65', 'A 25% discount leaves 75% of $80: 0.75 × 80 = $60.', { type: 'tape-diagram', total: '$80 (100%)', parts: ['25%', '25%', '25%', '−25%'], label: 'Tape diagram showing 80 dollars split into four 25 percent parts with one removed' }, 'CCSS.MATH.7.RP.A.3'],
      [3, 'A bookstore buys a novel for $12 and adds a 40% markup. What is the selling price? | $12.40 | $14.80 | $16.00 | *$16.80', '40% of $12 is $4.80, so the selling price is $12 + $4.80 = $16.80.', { type: 'tape-diagram', topLabel: 'Cost', parts: ['$12 (100%)'], secondRow: { label: 'Price', parts: ['$12', '+40% (?)'] }, label: 'Tape diagram showing 12 dollar cost plus 40 percent markup' }, 'CCSS.MATH.7.RP.A.3']
    ]
  });
  addImCheckpoint({
    id: 'im-7-u3', codePrefix: 'IM.7.U3', collection: 'im-68', grade: '7', unit: 'Unit 3',
    unitTitle: 'Circles & Area',
    title: 'IM Grade 7 · Unit 3 Checkpoint: Circles & Area',
    standard: 'CCSS.MATH.7.G.B.4', skill: 'Computing circumference and area of circles and semicircles', stemKey: 'circles_area',
    rows: [
      [1, 'A circle has diameter 10 cm. Using π ≈ 3.14, what is its circumference? | 15.7 cm | *31.4 cm | 78.5 cm | 62.8 cm', 'Use C = πd: 3.14 × 10 = 31.4 cm.', { type: 'circle-model', diameterLabel: 'd = 10 cm', footer: 'C = πd', label: 'Circle diagram with diameter labeled 10 cm' }, 'CCSS.MATH.7.G.B.4'],
      [1, 'A circular pond has radius 5 m. Using π ≈ 3.14, what is its area? | *78.5 m² | 31.4 m² | 15.7 m² | 157 m²', 'Use A = πr²: 3.14 × 5² = 3.14 × 25 = 78.5 m².', { type: 'circle-model', radiusLabel: 'r = 5 m', footer: 'A = πr²', label: 'Circle diagram with radius labeled 5 m' }, 'CCSS.MATH.7.G.B.4'],
      [2, 'A bicycle wheel has radius 7 in. What is its exact circumference in terms of π? | 7π in | 49π in | 28π in | *14π in', 'Use C = 2πr: 2 × π × 7 = 14π inches.', { type: 'circle-model', radiusLabel: 'r = 7 in', footer: 'C = 2πr', label: 'Circle diagram with radius labeled 7 inches' }, 'CCSS.MATH.7.G.B.4'],
      [2, 'A semicircle has diameter 12 ft (radius 6 ft). What is its exact area in terms of π? | 36π ft² | 12π ft² | *18π ft² | 6π ft²', 'Full circle area is π(6²) = 36π ft², so half the circle is 18π ft².', { type: 'circle-model', diameterLabel: 'd = 12 ft', shadedSector: 'half', footer: 'Area of shaded semicircle', label: 'Circle with diameter 12 ft and top semicircle shaded' }, 'CCSS.MATH.7.G.B.4'],
      [3, 'A circular garden has circumference 18π m. What is its exact area in terms of π? | 36π m² | *81π m² | 324π m² | 9π m²', 'From C = 2πr = 18π, the radius is r = 9 m, so A = π(9²) = 81π m².', { type: 'circle-model', radiusLabel: 'r = ?', footer: 'Circumference = 18π m', label: 'Circle with unknown radius and circumference 18 pi meters' }, 'CCSS.MATH.7.G.B.4']
    ]
  });
  addImCheckpoint({
    id: 'im-7-u4', codePrefix: 'IM.7.U4', collection: 'im-68', grade: '7', unit: 'Unit 4',
    unitTitle: 'Rational Number Arithmetic',
    title: 'IM Grade 7 · Unit 4 Checkpoint: Rational Number Arithmetic',
    standard: 'CCSS.MATH.7.NS.A.1', skill: 'Operating fluently with positive and negative rational numbers', stemKey: 'signed_arith',
    rows: [
      [1, 'Start at −6 on the number line and add −9. What is −6 + (−9)? | *−15 | −3 | 3 | 15', 'Adding −9 moves 9 units left from −6 to land at −15.', { type: 'number-line', ticks: ['−15', '−12', '−9', '−6', '−3', '0'], jumps: [{ from: 3, to: 0, label: '+ (−9)' }], mark: 0, label: 'Number line starting at negative 6 and jumping left 9 to negative 15' }, 'CCSS.MATH.7.NS.A.1'],
      [1, 'Compute (−7) × (−4). | −28 | −11 | 11 | *28', 'The product of two negative numbers is positive: (−7) × (−4) = 28.', { type: 'number-line', ticks: ['−28', '−14', '0', '14', '28'], mark: 4, markLabel: '(−7)(−4)', label: 'Number line from negative 28 to positive 28 marking 28' }, 'CCSS.MATH.7.NS.A.2'],
      [2, 'Compute (−48) ÷ 6 using the tape diagram of 6 equal parts. | 8 | −42 | *−8 | −6', 'Splitting −48 into 6 equal groups puts −8 in each group.', { type: 'tape-diagram', total: '−48', parts: ['?', '?', '?', '?', '?', '?'], label: 'Tape diagram dividing negative 48 into 6 equal parts' }, 'CCSS.MATH.7.NS.A.2'],
      [2, 'A submarine starts at −120 m and rises 15 m per minute for 4 minutes. What is its new elevation? | −180 m | *−60 m | −105 m | 60 m', 'Rising 15 m/min for 4 min adds +60 m: −120 + 60 = −60 m.', { type: 'number-line', ticks: ['−120', '−90', '−60', '−30', '0'], jumps: [{ from: 0, to: 2, label: '+60 m' }], mark: 2, label: 'Number line rising 60 meters from negative 120 to negative 60' }, 'CCSS.MATH.7.NS.A.3'],
      [3, 'Write the fraction −3/8 as a terminating decimal. | *−0.375 | −0.38 | −0.325 | −3.8', 'Divide 3 by 8 to get 0.375, then keep the negative sign: −0.375.', { type: 'number-line', ticks: ['−1', '−0.5', '−0.375', '−0.25', '0'], mark: 2, markLabel: '−3/8', label: 'Number line between negative 1 and 0 marking negative 3 eighths' }, 'CCSS.MATH.7.NS.A.2']
    ]
  });
  addImCheckpoint({
    id: 'im-7-u5', codePrefix: 'IM.7.U5', collection: 'im-68', grade: '7', unit: 'Unit 5',
    unitTitle: 'Expressions, Equations & Inequalities',
    title: 'IM Grade 7 · Unit 5 Checkpoint: Equations & Inequalities',
    standard: 'CCSS.MATH.7.EE.B.4', skill: 'Simplifying linear expressions and solving two-step equations and inequalities', stemKey: 'expr_eq',
    rows: [
      [1, 'Solve the two-step equation shown in the tape diagram: 3x + 7 = 28. | x = 11.7 | x = 21 | *x = 7 | x = 9', 'Subtract 7 from 28 to get 3x = 21, then divide by 3 to get x = 7.', { type: 'tape-diagram', total: '28', parts: ['x', 'x', 'x', '7'], label: 'Tape diagram showing three x parts plus 7 totaling 28' }, 'CCSS.MATH.7.EE.B.4'],
      [1, 'Use the tape diagram to solve 2(x − 5) = 16. | x = 3 | *x = 13 | x = 10.5 | x = 21', 'Each half equals 8, so x − 5 = 8 and x = 13.', { type: 'tape-diagram', total: '16', parts: ['x − 5', 'x − 5'], label: 'Tape diagram splitting 16 into two parts of x minus 5' }, 'CCSS.MATH.7.EE.B.4'],
      [2, 'Simplify by combining like terms: 5x − 3 − 2x + 9. | *3x + 6 | 7x + 6 | 3x − 12 | 3x + 12', 'Combine 5x − 2x = 3x and −3 + 9 = +6 to get 3x + 6.', { type: 'area-model', rows: ['Terms'], cols: ['5x − 2x', '−3 + 9'], cells: [['3x', '?']], highlight: [0, 1], label: 'Grouping table combining 5x minus 2x and negative 3 plus 9' }, 'CCSS.MATH.7.EE.A.1'],
      [2, 'Solve the inequality −2x + 6 ≤ 14. | x ≤ −4 | x ≥ 4 | x ≤ −10 | *x ≥ −4', 'Subtract 6 to get −2x ≤ 8, then divide by −2 and reverse the sign: x ≥ −4.', { type: 'number-line', ticks: ['−6', '−4', '−2', '0', '2'], mark: 1, markLabel: '−4', label: 'Number line marking boundary point negative 4' }, 'CCSS.MATH.7.EE.B.4'],
      [3, 'A gym charges a $15 signup fee plus $8 per visit. Mia has at most $55. What is the greatest whole number of visits she can afford? | 4 visits | 6 visits | *5 visits | 7 visits', 'Solve 15 + 8v ≤ 55: 8v ≤ 40, so v ≤ 5 visits.', { type: 'tape-diagram', total: '≤ $55', parts: ['$15', '$8v'], label: 'Tape diagram modeling 15 plus 8v at most 55 dollars' }, 'CCSS.MATH.7.EE.B.4']
    ]
  });
  addImCheckpoint({
    id: 'im-7-u6', codePrefix: 'IM.7.U6', collection: 'im-68', grade: '7', unit: 'Unit 6',
    unitTitle: 'Probability & Sampling',
    title: 'IM Grade 7 · Unit 6 Checkpoint: Probability & Sampling',
    standard: 'CCSS.MATH.7.SP.C.7', skill: 'Computing simple and compound probabilities and evaluating random samples', stemKey: 'prob_sample',
    rows: [
      [1, 'A fair spinner has 8 equal sectors: 3 blue, 2 green, and 3 yellow. What is P(green)? | 1/8 | 3/8 | 1/3 | *1/4', 'Two of the 8 equal sectors are green: 2/8 simplifies to 1/4.', { type: 'fraction-strip', strips: [{ denom: 8, shaded: 3, shaded2: 2, label: '3B · 2G · 3Y' }], label: 'Eight equal parts showing 3 blue, 2 green, and 3 yellow sectors' }, 'CCSS.MATH.7.SP.C.7'],
      [1, 'A standard 6-sided die is rolled 60 times. About how many times should it land on a number greater than 4? | 10 times | 30 times | *20 times | 40 times', 'Two faces (5 and 6) exceed 4, so P = 2/6 = 1/3 and 60 × 1/3 = 20 times.', { type: 'fraction-strip', strips: [{ denom: 6, shaded: 2, label: '{5, 6} out of 6' }], label: 'Six equal die outcomes with 2 outcomes greater than 4 shaded' }, 'CCSS.MATH.7.SP.C.5'],
      [2, 'A coin is flipped and a fair 4-section spinner (A, B, C, D) is spun. How many equally likely outcomes are in the sample space? | 6 outcomes | *8 outcomes | 12 outcomes | 16 outcomes', 'Multiply the choices for each stage: 2 × 4 = 8 equally likely outcomes.', { type: 'array-grid', rows: 2, cols: 4, shaded: 8, mode: 'squares', rowLabel: 'H / T', colLabel: 'A · B · C · D', label: '2 by 4 sample space grid for coin flip and 4-section spinner' }, 'CCSS.MATH.7.SP.C.8'],
      [2, 'Using the 2-by-4 sample space (coin flip and spinner A–D), what is P(Heads and A)? | *1/8 | 1/4 | 1/2 | 2/8', 'Only 1 cell out of 8 equally likely cells is (Heads, A), so P = 1/8.', { type: 'array-grid', rows: 2, cols: 4, shaded: 1, mode: 'squares', rowLabel: 'H / T', colLabel: '1 favorable of 8', label: '2 by 4 sample space grid with 1 favorable outcome shaded' }, 'CCSS.MATH.7.SP.C.8'],
      [3, 'A principal wants to estimate the favorite lunch of all 600 students. Which sample is most likely representative? | 60 students standing in the pizza line | 60 eighth-grade athletes | 60 teachers in the lounge | *60 students picked at random from the full roster', 'Random selection across the entire population avoids convenience and subgroup bias.', { type: 'tape-diagram', total: '600 students (Population)', parts: ['Gr 6 random', 'Gr 7 random', 'Gr 8 random'], label: 'Random sampling across all grades of a 600 student population' }, 'CCSS.MATH.7.SP.A.1']
    ]
  });

  /* ---- Grade 8: IM Checkpoints (6 units × 5 = 30 items) ---- */
  addImCheckpoint({
    id: 'im-8-u1', codePrefix: 'IM.8.U1', collection: 'im-68', grade: '8', unit: 'Unit 1',
    unitTitle: 'Rigid Transformations & Congruence',
    title: 'IM Grade 8 · Unit 1 Checkpoint: Rigid Transformations & Congruence',
    standard: 'CCSS.MATH.8.G.A.3', skill: 'Performing translations, reflections, rotations, and congruence proofs', stemKey: 'rigid_trans',
    rows: [
      [1, 'Point A(−2, 3) is translated 5 units right and 2 units down. What are the coordinates of A’? | *(3, 1) | (−7, 5) | (3, 5) | (0, 1)', 'Add 5 to x and subtract 2 from y: (−2 + 5, 3 − 2) = (3, 1).', { type: 'coordinate-grid', minX: -5, maxX: 5, minY: -3, maxY: 5, stepX: 1, stepY: 1, points: [{ x: -2, y: 3, label: 'A(−2,3)' }, { x: 3, y: 1, label: "A'(?,?)", color: '#b45309' }], lines: [{ x1: -2, y1: 3, x2: 3, y2: 1, dashed: true }], label: 'Translation on grid from A at negative 2 comma 3 by right 5 down 2' }, 'CCSS.MATH.8.G.A.3'],
      [1, 'Point B(4, −1) is reflected across the x-axis. What are the coordinates of B’? | (−4, −1) | *(4, 1) | (−4, 1) | (−1, 4)', 'Reflecting across the x-axis keeps x = 4 and negates y to +1.', { type: 'coordinate-grid', minX: -2, maxX: 6, minY: -4, maxY: 4, stepX: 2, stepY: 2, points: [{ x: 4, y: -1, label: 'B(4,−1)' }, { x: 4, y: 1, label: "B'", color: '#b45309' }], label: 'Reflection across x-axis of point B at 4 comma negative 1' }, 'CCSS.MATH.8.G.A.3'],
      [2, 'Point C(3, 2) is rotated 90° counterclockwise about the origin (0, 0). What are the coordinates of C’? | (2, −3) | (−3, −2) | *(−2, 3) | (3, −2)', 'A 90° counterclockwise rotation maps (x, y) to (−y, x), giving (−2, 3).', { type: 'coordinate-grid', minX: -4, maxX: 4, minY: -2, maxY: 4, stepX: 1, stepY: 1, points: [{ x: 3, y: 2, label: 'C(3,2)' }, { x: -2, y: 3, label: "C'", color: '#b45309' }], label: '90 degree counterclockwise rotation of C at 3 comma 2 about the origin' }, 'CCSS.MATH.8.G.A.3'],
      [2, 'Triangle ABC has side lengths 5 cm, 6 cm, and 8 cm with angle B = 52°. After a rotation and translation to form △A’B’C’, what is angle B’? | 38° | 128° | 104° | *52°', 'Rigid transformations preserve all angle measures and side lengths, so angle B’ = 52°.', { type: 'scale-figure', shape: 'triangle', orig: { label: '△ABC', dims: ['8 cm', '52°'] }, scaled: { label: "△A'B'C'", dims: ['8 cm', '?°'] }, arrowLabel: 'Rigid', label: 'Congruent triangles under rotation and translation preserving 52 degree angle' }, 'CCSS.MATH.8.G.A.1'],
      [3, 'Which transformation sequence proves Figure 1 is congruent to Figure 2? | *A reflection followed by a translation | A dilation by factor 2 and a translation | A horizontal stretch by factor 2 | A dilation by factor 1/2', 'Only rigid motions (translations, rotations, reflections) preserve size and prove congruence.', { type: 'coordinate-grid', minX: -5, maxX: 5, minY: -4, maxY: 4, stepX: 1, stepY: 1, polygons: [{ pts: [[-4, 1], [-1, 1], [-4, 3]], label: 'Fig 1' }, { pts: [[4, -1], [1, -1], [4, -3]], fill: '#fef3c7', stroke: '#b45309', label: 'Fig 2' }], label: 'Two congruent right triangles in opposite quadrants on coordinate grid' }, 'CCSS.MATH.8.G.A.2']
    ]
  });
  addImCheckpoint({
    id: 'im-8-u2', codePrefix: 'IM.8.U2', collection: 'im-68', grade: '8', unit: 'Unit 2',
    unitTitle: 'Dilations & Similarity',
    title: 'IM Grade 8 · Unit 2 Checkpoint: Dilations & Similarity',
    standard: 'CCSS.MATH.8.G.A.4', skill: 'Applying coordinate dilations, similarity ratios, and triangle angle sums', stemKey: 'scale_draw',
    rows: [
      [1, 'Point P(3, −2) is dilated with center (0, 0) and scale factor 3. What are the coordinates of P’? | (6, 1) | *(9, −6) | (1, −2/3) | (−9, 6)', 'Multiply both coordinates by scale factor 3: (3 × 3, −2 × 3) = (9, −6).', { type: 'coordinate-grid', minX: -2, maxX: 10, minY: -8, maxY: 2, stepX: 2, stepY: 2, points: [{ x: 3, y: -2, label: 'P(3,−2)' }, { x: 9, y: -6, label: "P'", color: '#b45309' }], lines: [{ x1: 0, y1: 0, x2: 9, y2: -6, dashed: true }], label: 'Dilation from origin scaling point P at 3 comma negative 2 by factor 3' }, 'CCSS.MATH.8.G.A.3'],
      [1, 'A right triangle with legs 6 and 8 is dilated from the origin by scale factor 1/2. What is the length of the shorter leg of the image? | 4 units | 12 units | *3 units | 2 units', 'Multiply the shorter leg by 1/2: 6 × 1/2 = 3 units.', { type: 'scale-figure', shape: 'triangle', orig: { label: 'Original', dims: ['8', '6'] }, scaled: { label: 'Dilation (×½)', dims: ['4', '?'] }, arrowLabel: '× ½', label: 'Triangle with legs 6 and 8 dilated by scale factor one half' }, 'CCSS.MATH.8.G.A.4'],
      [2, 'Two similar triangles have corresponding side lengths 4 cm and 10 cm. If another side of the smaller triangle is 6 cm, what is its matching side in the larger triangle? | 12 cm | 16 cm | 24 cm | *15 cm', 'The scale factor is 10 ÷ 4 = 2.5, so 6 × 2.5 = 15 cm.', { type: 'scale-figure', shape: 'triangle', orig: { label: 'Small', dims: ['6 cm', '4 cm'] }, scaled: { label: 'Large', dims: ['? cm', '10 cm'] }, arrowLabel: 'Similar', label: 'Similar triangles with corresponding sides 4 cm to 10 cm and 6 cm to unknown' }, 'CCSS.MATH.8.G.A.4'],
      [2, 'Two angles of a triangle measure 48° and 67°. What is the measure of the third angle? | *65° | 75° | 115° | 55°', 'Interior angles of a triangle sum to 180°: 180° − (48° + 67°) = 65°.', { type: 'tape-diagram', total: '180° (triangle angle sum)', parts: ['48°', '67°', '?'], label: 'Tape diagram showing triangle angles 48, 67, and unknown summing to 180 degrees' }, 'CCSS.MATH.8.G.A.5'],
      [3, 'Triangle PQR has angles 35° and 70°. Triangle STU has angles 35° and 75°. Are △PQR and △STU similar? | No, because 70° ≠ 75° | *Yes, because both triangles have angles 35°, 70°, 75° | No, side lengths are missing | Only if their areas match', 'In △PQR, the third angle is 180° − 105° = 75°, so both triangles share matching angles (AA similarity).', { type: 'scale-figure', shape: 'triangle', orig: { label: '△PQR', dims: ['35°, 70°', '?°'] }, scaled: { label: '△STU', dims: ['35°, 75°', '?°'] }, arrowLabel: 'AA?', label: 'Two triangles compared for AA similarity with angles 35, 70 and 35, 75' }, 'CCSS.MATH.8.G.A.5']
    ]
  });
  addImCheckpoint({
    id: 'im-8-u3', codePrefix: 'IM.8.U3', collection: 'im-68', grade: '8', unit: 'Unit 3',
    unitTitle: 'Linear Relationships & Slope',
    title: 'IM Grade 8 · Unit 3 Checkpoint: Linear Relationships & Slope',
    standard: 'CCSS.MATH.8.EE.B.6', skill: 'Deriving slope from similar triangles, graphing lines, and comparing rates', stemKey: 'linear_slope',
    rows: [
      [1, 'Use the slope triangle between (1, 2) and (5, 8) on the grid. What is the slope of the line? | 2/3 | 6 | *3/2 | 2', 'Rise is 8 − 2 = 6 and run is 5 − 1 = 4, so slope = 6/4 = 3/2.', { type: 'coordinate-grid', minX: 0, maxX: 6, minY: 0, maxY: 10, stepX: 1, stepY: 2, points: [{ x: 1, y: 2, label: '(1,2)' }, { x: 5, y: 8, label: '(5,8)' }], lines: [{ x1: 1, y1: 2, x2: 5, y2: 8 }, { x1: 1, y1: 2, x2: 5, y2: 2, dashed: true, color: '#b45309' }, { x1: 5, y1: 2, x2: 5, y2: 8, dashed: true, color: '#b45309' }], label: 'Slope triangle on coordinate grid between 1 comma 2 and 5 comma 8' }, 'CCSS.MATH.8.EE.B.6'],
      [1, 'A line has slope −2 and y-intercept (0, 5). Which equation represents this line? | y = 5x − 2 | y = 2x + 5 | y = −2x − 5 | *y = −2x + 5', 'Substitute m = −2 and b = 5 into slope-intercept form y = mx + b.', { type: 'coordinate-grid', minX: -1, maxX: 4, minY: -2, maxY: 6, stepX: 1, stepY: 2, points: [{ x: 0, y: 5, label: '(0,5)' }, { x: 2, y: 1, label: '(2,1)' }], lines: [{ x1: 0, y1: 5, x2: 3, y2: -1 }], label: 'Line with y-intercept 5 and slope negative 2 through 2 comma 1' }, 'CCSS.MATH.8.EE.B.6'],
      [2, 'Runner A runs at y = 6x meters per second. Runner B’s distance graph goes through (0, 0) and (5, 35). Who runs faster and by how much? | *Runner B by 1 m/s | Runner A by 1 m/s | Both run at 6 m/s | Runner B by 5 m/s', 'Runner B runs 35 ÷ 5 = 7 m/s, which is 1 m/s faster than Runner A at 6 m/s.', { type: 'coordinate-grid', minX: 0, maxX: 6, minY: 0, maxY: 40, stepX: 1, stepY: 10, points: [{ x: 5, y: 35, label: 'B(5,35)' }, { x: 5, y: 30, label: 'A(5,30)', color: '#b45309' }], lines: [{ x1: 0, y1: 0, x2: 5, y2: 35 }, { x1: 0, y1: 0, x2: 5, y2: 30, dashed: true, color: '#b45309' }], label: 'Distance-time graph comparing Runner A at 6 m/s and Runner B through 5 comma 35' }, 'CCSS.MATH.8.EE.B.5'],
      [2, 'What is the y-intercept of the linear equation 2x + 3y = 12? | (0, 6) | *(0, 4) | (0, 12) | (0, 3)', 'At the y-intercept x = 0, so 3y = 12 and y = 4, giving (0, 4).', { type: 'coordinate-grid', minX: 0, maxX: 7, minY: 0, maxY: 6, stepX: 1, stepY: 1, points: [{ x: 0, y: 4, label: '(0,?)' }, { x: 6, y: 0, label: '(6,0)' }], lines: [{ x1: 0, y1: 4, x2: 6, y2: 0 }], label: 'Line 2x plus 3y equals 12 showing x-intercept 6 and y-intercept' }, 'CCSS.MATH.8.EE.B.6'],
      [3, 'Why do any two slope triangles drawn on the same non-vertical line give the exact same slope? | All triangles have equal areas | Their hypotenuses always equal 1 | *They are similar triangles, so rise-to-run ratios are equal | Every line passes through the origin', 'Horizontal and vertical legs create congruent right and corresponding angles, making all slope triangles similar.', { type: 'coordinate-grid', minX: 0, maxX: 6, minY: 0, maxY: 6, stepX: 1, stepY: 1, lines: [{ x1: 0, y1: 1, x2: 6, y2: 4 }, { x1: 0, y1: 1, x2: 2, y2: 1, dashed: true, color: '#b45309' }, { x1: 2, y1: 1, x2: 2, y2: 2, dashed: true, color: '#b45309' }, { x1: 2, y1: 2, x2: 6, y2: 2, dashed: true, color: '#b45309' }, { x1: 6, y1: 2, x2: 6, y2: 4, dashed: true, color: '#b45309' }], label: 'Two similar slope triangles along the same line showing equal rise over run' }, 'CCSS.MATH.8.EE.B.6']
    ]
  });
  addImCheckpoint({
    id: 'im-8-u4', codePrefix: 'IM.8.U4', collection: 'im-68', grade: '8', unit: 'Unit 4',
    unitTitle: 'Linear Equations & Systems',
    title: 'IM Grade 8 · Unit 4 Checkpoint: Linear Equations & Systems',
    standard: 'CCSS.MATH.8.EE.C.8', skill: 'Solving multi-step linear equations and systems of two linear equations', stemKey: 'linear_slope',
    rows: [
      [1, 'Solve the linear equation 5x − 4 = 2x + 11. | x = 1 | x = 3 | x = 7 | *x = 5', 'Subtract 2x and add 4 on both sides to get 3x = 15, so x = 5.', { type: 'tape-diagram', topLabel: 'Left', parts: ['5x − 4'], secondRow: { label: 'Right', parts: ['2x + 11'] }, label: 'Balance diagram equating 5x minus 4 and 2x plus 11' }, 'CCSS.MATH.8.EE.C.7'],
      [1, 'On the grid, y = 2x + 1 and y = −x + 7 intersect at one point. What is the solution to the system? | *(2, 5) | (5, 2) | (0, 1) | (0, 7)', 'Check (2, 5): 2(2) + 1 = 5 and −2 + 7 = 5, so both equations hold at (2, 5).', { type: 'coordinate-grid', minX: 0, maxX: 6, minY: 0, maxY: 8, stepX: 1, stepY: 2, points: [{ x: 2, y: 5, label: '(2,5)', color: '#b45309' }], lines: [{ x1: 0, y1: 1, x2: 3.5, y2: 8 }, { x1: 0, y1: 7, x2: 6, y2: 1 }], label: 'Two intersecting lines meeting at solution point 2 comma 5' }, 'CCSS.MATH.8.EE.C.8'],
      [2, 'Solve the system by substitution: y = 3x and x + y = 20. | (4, 16) | *(5, 15) | (15, 5) | (6, 14)', 'Substitute y = 3x into x + y = 20 to get 4x = 20, so x = 5 and y = 15.', { type: 'tape-diagram', total: 'x + y = 20', parts: ['x', 'x', 'x', 'x'], label: 'Substitution tape diagram showing x plus 3x equals 20' }, 'CCSS.MATH.8.EE.C.8'],
      [2, 'How many solutions does the system y = 4x + 2 and y = 4x − 3 have? | Exactly one | Infinitely many | *No solution | Exactly two', 'Both lines have slope 4 with different y-intercepts, so they are parallel and never intersect.', { type: 'coordinate-grid', minX: -2, maxX: 4, minY: -4, maxY: 8, stepX: 1, stepY: 2, lines: [{ x1: -1, y1: -2, x2: 1.5, y2: 8 }, { x1: 0, y1: -3, x2: 2.5, y2: 7, color: '#b45309' }], label: 'Two parallel lines with slope 4 and y-intercepts 2 and negative 3' }, 'CCSS.MATH.8.EE.C.8'],
      [3, 'Solve 2(3x − 1) + 4 = 4x + 14. | x = 4 | x = 5 | x = 8 | *x = 6', 'Expand to 6x − 2 + 4 = 4x + 14, simplify to 6x + 2 = 4x + 14, giving 2x = 12 and x = 6.', { type: 'area-model', rows: ['2'], cols: ['3x', '−1'], cells: [['6x', '−2']], footer: 'Add 4, then equate to 4x + 14', label: 'Distributive area model for 2 times quantity 3x minus 1' }, 'CCSS.MATH.8.EE.C.7']
    ]
  });
  addImCheckpoint({
    id: 'im-8-u5', codePrefix: 'IM.8.U5', collection: 'im-68', grade: '8', unit: 'Unit 5',
    unitTitle: 'Functions & Volume',
    title: 'IM Grade 8 · Unit 5 Checkpoint: Functions & Volume',
    standard: 'CCSS.MATH.8.G.C.9', skill: 'Identifying functions and computing cylinder, cone, and sphere volumes', stemKey: 'func_vol',
    rows: [
      [1, 'Which set of ordered pairs represents a function (each input has exactly one output)? | *{(1, 4), (2, 7), (3, 7)} | {(1, 2), (1, 5), (2, 6)} | {(3, 0), (3, 4), (5, 1)} | {(2, 1), (4, 3), (2, 8)}', 'Each input (1, 2, 3) pairs with only one output; repeated outputs are allowed.', { type: 'coordinate-grid', minX: 0, maxX: 5, minY: 0, maxY: 8, stepX: 1, stepY: 2, points: [{ x: 1, y: 4, label: '(1,4)' }, { x: 2, y: 7, label: '(2,7)' }, { x: 3, y: 7, label: '(3,7)' }], label: 'Coordinate grid plotting function inputs 1, 2, and 3 with unique outputs' }, 'CCSS.MATH.8.F.A.1'],
      [1, 'Which equation defines a nonlinear function? | y = 3x − 4 | y = −0.5x | *y = x² + 1 | y = 7', 'Because x is squared, the rate of change varies and the graph curves as a parabola.', { type: 'coordinate-grid', minX: -3, maxX: 3, minY: 0, maxY: 10, stepX: 1, stepY: 2, points: [{ x: -2, y: 5 }, { x: -1, y: 2 }, { x: 0, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 5 }], lines: [{ x1: -2, y1: 5, x2: -1, y2: 2 }, { x1: -1, y1: 2, x2: 0, y2: 1 }, { x1: 0, y1: 1, x2: 1, y2: 2 }, { x1: 1, y1: 2, x2: 2, y2: 5 }], label: 'Curved graph of y equals x squared plus 1 on coordinate grid' }, 'CCSS.MATH.8.F.A.3'],
      [2, 'A cylinder has radius 3 cm and height 10 cm. What is its exact volume using V = πr²h? | 30π cm³ | *90π cm³ | 60π cm³ | 300π cm³', 'Base area is π(3²) = 9π cm²; multiply by height 10 cm to get 90π cm³.', { type: 'scale-figure', shape: 'cylinder', orig: { label: 'Cylinder', dims: ['r = 3 cm', 'h = 10 cm'] }, scaled: { label: 'V = πr²h', dims: ['Base = 9π', 'V = ?'] }, arrowLabel: '× h', label: 'Cylinder with radius 3 cm and height 10 cm' }, 'CCSS.MATH.8.G.C.9'],
      [2, 'A cone has the same base radius (3 cm) and height (10 cm) as a cylinder with volume 90π cm³. What is the cone’s volume? | 45π cm³ | 60π cm³ | 270π cm³ | *30π cm³', 'A cone holds one-third the volume of the matching cylinder: (1/3)(90π) = 30π cm³.', { type: 'tape-diagram', total: 'Cylinder = 90π cm³', parts: ['Cone', 'Cone', 'Cone'], label: 'Tape diagram showing 3 equal cone volumes fill one matching cylinder' }, 'CCSS.MATH.8.G.C.9'],
      [3, 'A sphere has radius 3 in. Using V = (4/3)πr³, what is its exact volume? | 12π in³ | *36π in³ | 27π in³ | 108π in³', 'Cube the radius (3³ = 27), then compute (4/3) × 27π = 36π in³.', { type: 'circle-model', radiusLabel: 'r = 3 in', footer: 'Sphere: V = (4/3)πr³', label: 'Cross-section of sphere with radius 3 inches' }, 'CCSS.MATH.8.G.C.9']
    ]
  });
  addImCheckpoint({
    id: 'im-8-u6', codePrefix: 'IM.8.U6', collection: 'im-68', grade: '8', unit: 'Unit 6',
    unitTitle: 'Pythagorean Theorem & Associations',
    title: 'IM Grade 8 · Unit 6 Checkpoint: Pythagorean Theorem & Associations',
    standard: 'CCSS.MATH.8.G.B.7', skill: 'Applying the Pythagorean theorem and interpreting scatter plot associations', stemKey: 'pythag_assoc',
    rows: [
      [1, 'A right triangle has legs of length 6 cm and 8 cm. What is the length of the hypotenuse c? | 14 cm | 12 cm | 9 cm | *10 cm', 'Compute c² = 6² + 8² = 36 + 64 = 100, so c = √100 = 10 cm.', { type: 'right-triangle', legA: '6 cm', legB: '8 cm', hyp: 'c = ?', footer: 'a² + b² = c²', label: 'Right triangle with legs 6 cm and 8 cm and unknown hypotenuse' }, 'CCSS.MATH.8.G.B.7'],
      [1, 'A right triangle has hypotenuse 13 ft and one leg 5 ft. What is the length of the other leg? | 8 ft | *12 ft | 18 ft | 11 ft', 'Solve 5² + b² = 13²: b² = 169 − 25 = 144, so b = 12 ft.', { type: 'right-triangle', legA: '5 ft', legB: 'b = ?', hyp: '13 ft', footer: '5² + b² = 13²', label: 'Right triangle with leg 5 ft, hypotenuse 13 ft, and unknown leg b' }, 'CCSS.MATH.8.G.B.7'],
      [2, 'Find the distance between points (1, 2) and (4, 6) on the coordinate plane. | *5 units | 7 units | 12 units | 25 units', 'The right triangle has legs 4 − 1 = 3 and 6 − 2 = 4, so d = √(3² + 4²) = 5 units.', { type: 'coordinate-grid', minX: 0, maxX: 6, minY: 0, maxY: 7, stepX: 1, stepY: 1, points: [{ x: 1, y: 2, label: '(1,2)' }, { x: 4, y: 6, label: '(4,6)' }], lines: [{ x1: 1, y1: 2, x2: 4, y2: 6, color: '#b45309' }, { x1: 1, y1: 2, x2: 4, y2: 2, dashed: true }, { x1: 4, y1: 2, x2: 4, y2: 6, dashed: true }], label: 'Coordinate grid showing distance triangle between 1 comma 2 and 4 comma 6' }, 'CCSS.MATH.8.G.B.8'],
      [2, 'On a scatter plot comparing hours of practice (x) to quiz score (y), points cluster tightly upward from left to right. What association is shown? | Negative linear association | No association | *Positive linear association | Constant zero slope', 'As x increases, y increases along a straight trend, showing a positive linear association.', { type: 'coordinate-grid', minX: 0, maxX: 6, minY: 0, maxY: 6, stepX: 1, stepY: 1, points: [{ x: 1, y: 1.5 }, { x: 2, y: 2.3 }, { x: 3, y: 3.1 }, { x: 4, y: 4.2 }, { x: 5, y: 5.0 }], lines: [{ x1: 0.5, y1: 1, x2: 5.5, y2: 5.5, dashed: true, color: '#b45309' }], label: 'Scatter plot with points rising tightly along a positive linear trend line' }, 'CCSS.MATH.8.SP.A.1'],
      [3, 'A line of best fit for tree height y (in ft) after x years is y = 1.8x + 4. What does the slope 1.8 represent? | The tree started at 1.8 feet tall | The tree reaches 4 feet per year | *The tree grows about 1.8 feet per year | The tree stops growing after 4 years', 'Slope measures the predicted change in y (feet) per 1-unit increase in x (year).', { type: 'coordinate-grid', minX: 0, maxX: 5, minY: 0, maxY: 14, stepX: 1, stepY: 2, points: [{ x: 0, y: 4, label: '(0,4)' }, { x: 5, y: 13, label: '(5,13)' }], lines: [{ x1: 0, y1: 4, x2: 5, y2: 13 }], label: 'Trend line y equals 1.8x plus 4 from 0 comma 4 to 5 comma 13' }, 'CCSS.MATH.8.SP.A.3']
    ]
  });

  /* ============================================================================
     Grades 6–12 Classify-Style Assessment Item Sets (30 sets × 4 = 120 items)
     - 10 Passage-Based ELA Sets (Grades 6–8 & 9–12 informational + literary)
     - 10 Secondary Math Sets (Algebra 1, Geometry, Probability & Statistics)
     - 10 High School Science Sets (Biology, Chemistry, Physics, Earth Systems)
     ============================================================================ */

  function addClassifySet(cfg) {
    var passageObj = cfg.passage ? {
      id: cfg.id + '-passage',
      title: cfg.passage.title,
      genre: cfg.passage.genre,
      text: cfg.passage.text
    } : null;
    var built = cfg.rows.map(function (row, idx) {
      var std = row[3] || cfg.standard;
      var visual = row[4] || null;
      var itemObj = {
        id: cfg.codePrefix + '-' + (idx + 1),
        collection: 'classify',
        setId: cfg.id,
        setTitle: cfg.title,
        domain: cfg.domain,
        subject: cfg.subject,
        grade: cfg.grade,
        standard: std,
        skill: cfg.skill,
        dok: row[0],
        line: '[STD:' + std + '] [DOK:' + row[0] + '] ' + row[1],
        rationale: row[2]
      };
      if (passageObj) itemObj.passage = passageObj;
      if (visual) itemObj.visual = visual;
      classifyItems.push(itemObj);
      return itemObj;
    });
    classifySets.push({
      id: cfg.id,
      collection: 'classify',
      subject: cfg.subject,
      grade: cfg.grade,
      domain: cfg.domain,
      title: cfg.title,
      standard: cfg.standard,
      skill: cfg.skill,
      passage: passageObj,
      items: built
    });
  }

  /* ---- A. Passage-Based ELA Comprehension Sets (10 sets × 4 = 40 items) ---- */
  addClassifySet({
    id: 'cls-ela-6-info', codePrefix: 'CLS.ELA6.I1', subject: 'ela', grade: '6', domain: 'Informational Passage',
    title: 'Classify Gr 6 ELA (Informational): Tidal Marsh Buffers',
    standard: 'CCSS.ELA.RI.6.2', skill: 'Central idea, evidence, and vocabulary in informational passages',
    passage: {
      title: 'Tidal Marsh Buffers Along the Coast',
      genre: 'Informational',
      text: 'Along shallow Atlantic bays, salt marshes act as living sponges during coastal storms. Dense cordgrass stems slow incoming waves before water reaches neighborhood roads. Beneath the surface, tangled roots trap silt carried by the tide, gradually raising the marsh floor even as sea levels rise. Unlike concrete seawalls, which deflect wave energy sideways and often scour neighboring beaches, a healthy marsh absorbs energy across its full width. When towns replace undersized road culverts with wider bridges, tidal water circulates freely again, allowing native grasses to return within a few seasons.'
    },
    rows: [
      [1, 'According to the passage, what do cordgrass roots trap beneath the marsh surface? | Concrete gravel | *Tidal silt | Road salt | Sand dunes', 'The passage states that tangled roots trap silt carried by the tide.', 'CCSS.ELA.RI.6.1'],
      [2, 'Which statement best expresses the central idea of the passage? | *Healthy salt marshes naturally absorb storm waves and recover when tidal flow is restored | Concrete seawalls are cheaper to build than road bridges | Cordgrass grows only in freshwater rivers | Coastal towns should close all neighborhood roads during storms', 'Every sentence explains how marshes buffer storms and how restoring tidal flow helps them rebound.', 'CCSS.ELA.RI.6.2'],
      [2, 'In the passage, what does the word "scour" most nearly mean when describing waves near seawalls? | Gently paint | Freeze solid | *Erode or wear away forcefully | Quietly measure', 'Deflected wave energy washing away neighboring beaches gives context for forceful erosion.', 'CCSS.ELA.RI.6.4'],
      [3, 'Why does the author contrast salt marshes with concrete seawalls in the fourth sentence? | To prove seawalls never last longer than one storm | To argue that bridges are unnecessary near beaches | To show that silt blocks concrete culverts | *To highlight that marshes absorb wave energy instead of redirecting damage elsewhere', 'The contrast explains the distinct protective advantage of living marshes over hard walls.', 'CCSS.ELA.RI.6.5']
    ]
  });
  addClassifySet({
    id: 'cls-ela-6-lit', codePrefix: 'CLS.ELA6.L1', subject: 'ela', grade: '6', domain: 'Literary Passage',
    title: 'Classify Gr 6 ELA (Literary): The Lens Keeper’s Notebook',
    standard: 'CCSS.ELA.RL.6.4', skill: 'Plot, character inference, and figurative language in fiction',
    passage: {
      title: 'The Lens Keeper’s Notebook',
      genre: 'Literary',
      text: 'Fog pressed against the tower glass like wet wool as Mateo climbed the spiral stairs behind his grandmother. At the top, she opened a cloth-bound ledger whose pages smelled faintly of cedar and lamp oil. "Every keeper before us wrote down when the horn first answered a steamer," she said, pointing to a column of neat ink dates from 1912. Mateo traced a smudged margin note about an April gale. For the first time, the quiet island did not feel far away from the world; it felt like the hinge that held the harbor together.'
    },
    rows: [
      [1, 'What did earlier keepers record inside the cloth-bound ledger? | Recipes for winter soup | *Dates when the foghorn answered passing steamers | Prices of harbor lumber | Names of every bird on the island', 'Grandmother explicitly explains that keepers recorded when the horn first answered a steamer.', 'CCSS.ELA.RL.6.1'],
      [2, 'What does the simile "Fog pressed against the tower glass like wet wool" emphasize? | The glass was cracked and leaking | The tower was warm inside | *The fog looked thick, heavy, and damp | Sheep grazed beside the lighthouse', 'Wet wool evokes dense, heavy moisture blocking visibility.', 'CCSS.ELA.RL.6.4'],
      [2, 'How does Mateo’s view of the island change by the end of the excerpt? | He decides the stairs are too steep to climb again | *He shifts from feeling isolated to seeing the island as vital to the harbor | He becomes angry that the ledger has smudged ink | He plans to move away before the next April gale', 'The final sentence contrasts feeling far away with seeing the island as the hinge holding the harbor together.', 'CCSS.ELA.RL.6.3'],
      [3, 'Why does the author call the island "the hinge that held the harbor together"? | Because the lighthouse door has a rusty iron hinge | Because foghorns were made from brass hinges | Because Mateo wants to rebuild the dock | *To show that the station quietly connects and protects the ships relying on it', 'The metaphor captures how a small, overlooked place performs an essential linking role.', 'CCSS.ELA.RL.6.4']
    ]
  });
  addClassifySet({
    id: 'cls-ela-7-info', codePrefix: 'CLS.ELA7.I1', subject: 'ela', grade: '7', domain: 'Informational Passage',
    title: 'Classify Gr 7 ELA (Informational): Urban Tree Canopies',
    standard: 'CCSS.ELA.RI.7.8', skill: 'Evaluating evidence and central ideas in informational text',
    passage: {
      title: 'Urban Tree Canopies and Summer Street Heat',
      genre: 'Informational',
      text: 'During a July heat wave, two blocks half a mile apart can differ by more than 10 degrees Fahrenheit. Dark asphalt roofs and wide parking lots store solar heat all afternoon and release it long after sunset. Neighborhoods lined with mature trees stay cooler in two ways: leaves shade pavement directly, and transpiration releases water vapor that cools surrounding air. City foresters note, however, that planting saplings is only half the work. Without mulched soil beds, protective guards, and scheduled watering during their first three summers, nearly a third of newly planted street trees fail to survive.'
    },
    rows: [
      [1, 'According to the passage, what two processes allow mature street trees to cool a neighborhood? | Absorbing asphalt and blocking wind | *Direct shading and water vapor release through transpiration | Mulching sidewalks and reflecting moonlight | Storing solar heat and releasing it at night', 'The third sentence names both direct leaf shade and cooling from transpiration.', 'CCSS.ELA.RI.7.1'],
      [2, 'What is the central idea of the second half of the passage? | *Young urban trees require sustained early care to survive and deliver cooling benefits | Mature trees never need water during July | Asphalt parking lots cool down immediately after sunset | City foresters prefer shrubs over shade trees', 'The final two sentences emphasize mulching, guards, and three summers of watering to prevent sapling loss.', 'CCSS.ELA.RI.7.2'],
      [2, 'Which detail best supports the claim that planting saplings alone is insufficient? | Two blocks can differ by 10 degrees | Leaves shade dark pavement | *Nearly a third of new street trees fail without three summers of care | Asphalt stores heat in the afternoon', 'The survival statistic directly backs the warning about post-planting maintenance.', 'CCSS.ELA.RI.7.8'],
      [3, 'A city council cites this passage to fund a one-day tree-planting festival with zero maintenance budget. Which critique is most accurate? | *The plan ignores the passage’s warning that up to a third of saplings die without multi-year watering and protection | The passage proves saplings cool streets immediately on day one | The passage states that asphalt cannot be shaded | The plan follows every recommendation in the passage', 'Funding only planting contradicts the text’s central caution about three-year care.', 'CCSS.ELA.RI.7.8']
    ]
  });
  addClassifySet({
    id: 'cls-ela-7-lit', codePrefix: 'CLS.ELA7.L1', subject: 'ela', grade: '7', domain: 'Literary Passage',
    title: 'Classify Gr 7 ELA (Literary): Crossing the Low-Tide Causeway',
    standard: 'CCSS.ELA.RL.7.3', skill: 'Analyzing how setting shapes conflict and character choices',
    passage: {
      title: 'Crossing the Low-Tide Causeway',
      genre: 'Literary',
      text: 'At low tide, the granite causeway emerged like a gray spine linking the headland to Birch Island. Devon checked his watch: forty minutes before the incoming swell would cover the lowest stones. Beside him, his younger sister Tessa knelt to sketch a green crab tucked beneath wet bladderwrack. Devon’s impulse was to grab her sleeve and hurry across, as he always did when schedules tightened. Instead, he crouched beside her, pointed to the rising dark line along the pilings, and said, "Two minutes for the claws, then we race the water."'
    },
    rows: [
      [1, 'How much time remains before the incoming tide covers the lowest stones? | Twenty minutes | *Forty minutes | Two hours | Ten minutes', 'Devon checks his watch and notes forty minutes remain.', 'CCSS.ELA.RL.7.1'],
      [2, 'How does the tidal setting create tension in the scene? | The granite stones are too hot to walk on | *The rising tide sets a real deadline that conflicts with Tessa’s slow sketching | Birch Island has no crabs to draw | Devon has lost his watch in the seaweed', 'The forty-minute window before flooding creates urgency around Tessa stopping to sketch.', 'CCSS.ELA.RL.7.3'],
      [2, 'What does Devon’s final decision reveal about his character growth? | He no longer cares about safety near the water | He decides to abandon the crossing altogether | *He balances urgency with patience by giving Tessa a clear, respectful limit | He forces Tessa to leave her sketchbook behind', 'Rather than grabbing her sleeve as usual, he shares the tide clue and sets a two-minute boundary.', 'CCSS.ELA.RL.7.3'],
      [3, 'Why does the author describe the causeway as emerging "like a gray spine"? | To imply the island is actually a sleeping whale | To suggest the path is soft and flexible | To warn that granite breaks easily underfoot | *To picture a narrow, rocky ridge briefly revealed above the surrounding water', 'A spine conveys a narrow, segmented ridge of stone stretching between land and island.', 'CCSS.ELA.RL.7.4']
    ]
  });
  addClassifySet({
    id: 'cls-ela-8-info', codePrefix: 'CLS.ELA8.I1', subject: 'ela', grade: '8', domain: 'Informational Passage',
    title: 'Classify Gr 8 ELA (Informational): Community Repair Cafés',
    standard: 'CCSS.ELA.RI.8.5', skill: 'Analyzing paragraph structure and argument claims',
    passage: {
      title: 'How Community Repair Cafés Extend Device Lifespans',
      genre: 'Informational',
      text: 'Every month, volunteers at neighborhood repair cafés spread soldering irons, sewing needles, and screwdrivers across library tables. Visitors bring jammed toasters, frayed lamp cords, and sluggish laptops—items often priced so cheaply to replace that owners assume repair is pointless. Yet technicians at these gatherings fix more than 65 percent of items brought in, usually for the cost of a two-dollar fuse or switch. Critics note that volunteer clinics cannot keep pace with global electronics manufacturing. Organizers agree, but argue the real shift happens when a visitor watches a repair and stops treating broken goods as disposable.'
    },
    rows: [
      [1, 'Roughly what share of items brought to the repair cafés are successfully fixed? | About 20 percent | *More than 65 percent | Exactly 50 percent | Fewer than 10 percent', 'The third sentence reports technicians fix more than 65 percent of items.', 'CCSS.ELA.RI.8.1'],
      [2, 'What is the purpose of the fourth sentence ("Critics note that volunteer clinics cannot keep pace...")? | *It introduces a counterclaim so organizers can clarify the cafés’ deeper cultural goal | It proves that repair cafés increase electronic waste | It lists tools volunteers bring to the library | It explains how to replace a two-dollar fuse', 'Acknowledging the scale limitation sets up the organizers’ counterpoint in the final sentence.', 'CCSS.ELA.RI.8.5'],
      [2, 'Which central idea best summarizes the passage? | Libraries should sell replacement toasters | Volunteer repair takes longer than factory assembly | *Repair cafés divert working goods from waste while changing habits around disposability | Soldering irons are safer than sewing needles', 'The passage pairs the 65% repair rate with the mindset shift described at the end.', 'CCSS.ELA.RI.8.2'],
      [3, 'How does the final sentence refine the earlier evidence about the 65 percent repair rate? | It retracts the 65 percent figure as an error | It argues that only laptops should be repaired | It claims volunteer clinics will replace factories next year | *It suggests the long-term impact lies in teaching repair skills and mindset, not volume alone', 'Organizers concede scale limits and emphasize behavioral change when visitors watch repairs.', 'CCSS.ELA.RI.8.5']
    ]
  });
  addClassifySet({
    id: 'cls-ela-9-lit', codePrefix: 'CLS.ELA9.L1', subject: 'ela', grade: '9–10', domain: 'Literary Passage',
    title: 'Classify Gr 9–10 ELA (Literary): The Shipyard Drafting Table',
    standard: 'CCSS.ELA.RL.9-10.3', skill: 'Analyzing complex character motives and symbolism',
    passage: {
      title: 'The Shipyard Drafting Table',
      genre: 'Literary',
      text: 'Before the old boatyard closed, Elena’s uncle had offered her his oak drafting table, its corners polished smooth by forty winters of hull drawings. At sixteen, she had refused, insisting that naval architects now worked on bright screens, not penciled vellum. Three years later, standing in her cramped college studio while her CAD model froze for the second time, she sketched the stern curve freehand on scrap butcher paper. The pencil caught a subtle flare the algorithm had smoothed away. That evening she called her uncle—not to apologize for youth, but to ask if the table still fit through his cellar door.'
    },
    rows: [
      [1, 'Why did Elena initially refuse the oak drafting table at age sixteen? | It was too heavy to move up her apartment stairs | *She believed modern design belonged exclusively to digital screens | Her uncle asked her to pay for the vellum paper | She planned to study music instead of boat design', 'She insisted naval architects now worked on bright screens rather than penciled vellum.', 'CCSS.ELA.RL.9-10.1'],
      [2, 'What triggers the shift in Elena’s perspective three years later? | *A freehand sketch reveals a hull nuance that her frozen CAD software missed | Her college professor forbids computers in studio | Her uncle threatens to sell the oak table | She finishes her degree and retires from drafting', 'Sketching by hand reveals a subtle stern flare the algorithm had smoothed away.', 'CCSS.ELA.RL.9-10.3'],
      [2, 'What does the detail "corners polished smooth by forty winters of hull drawings" convey? | The oak wood was poorly constructed | The boatyard lacked proper heating | *The table carries decades of lived craft and patient work | Elena’s uncle only worked during snowstorms', 'Polished corners symbolize accumulated craftsmanship and continuity across decades.', 'CCSS.ELA.RL.9-10.4'],
      [3, 'Why does the narrator specify she called "not to apologize for youth, but to ask if the table still fit"? | To show Elena remains stubborn and ungrateful | To imply the cellar door is permanently jammed | To suggest she now rejects all computers forever | *To show her maturity is grounded in practical respect for craft rather than melodrama', 'Her unsentimental phone call demonstrates quiet integration of traditional and digital tools.', 'CCSS.ELA.RL.9-10.3']
    ]
  });
  addClassifySet({
    id: 'cls-ela-9-info', codePrefix: 'CLS.ELA9.I1', subject: 'ela', grade: '9–10', domain: 'Informational Passage',
    title: 'Classify Gr 9–10 ELA (Informational): Municipal Microgrids',
    standard: 'CCSS.ELA.RI.9-10.8', skill: 'Evaluating claims, trade-offs, and evidence in policy text',
    passage: {
      title: 'Evaluating Municipal Microgrid Proposals',
      genre: 'Informational',
      text: 'When ice storms topple regional transmission lines, a municipal microgrid can disconnect—or "island"—from the main grid and keep critical buildings powered using local solar arrays and battery banks. A 2025 feasibility study of three mid-sized coastal towns found that microgrids cut hospital and shelter outage hours by 84 percent over a five-year simulation. Upfront installation costs, however, averaged $4.2 million per site, raising concern among taxpayers on fixed incomes. Analysts therefore recommend pairing microgrid grants with shared regional purchasing rather than funding installations solely through local property taxes.'
    },
    rows: [
      [1, 'What does it mean for a municipal microgrid to "island" during an ice storm? | Build power lines only on offshore islands | *Disconnect from the main grid and supply critical local buildings independently | Shut down local solar arrays until spring | Double electricity rates during winter storms', 'The first sentence explicitly defines "island" as disconnecting to power critical buildings locally.', 'CCSS.ELA.RI.9-10.4'],
      [2, 'How does the passage achieve a balanced analysis of municipal microgrids? | *By presenting quantified reliability gains alongside upfront cost barriers and financing options | By quoting only solar equipment manufacturers | By ignoring taxpayers on fixed incomes | By claiming simulations are identical to real ice storms', 'The text weighs the 84% outage reduction against the $4.2M cost and tax burden.', 'CCSS.ELA.RI.9-10.6'],
      [2, 'Which limitation should a careful reader note about the 84 percent outage reduction figure? | It applies only to private residences | *It comes from a five-year simulation rather than five years of live post-build operation | It excludes hospitals and emergency shelters | It measures only summer cooling costs', 'Simulations rely on modeled weather and failure assumptions that should be verified against field data.', 'CCSS.ELA.RI.9-10.8'],
      [3, 'Which policy action aligns most closely with the analysts’ recommendation? | Cancel all backup power for hospitals | Fund the entire $4.2 million strictly through local property tax increases | *Seek external grants and pool equipment bids with neighboring towns to lower local tax impact | Wait until transmission lines never ice over again', 'The final sentence specifically recommends grants plus shared regional purchasing over sole property-tax funding.', 'CCSS.ELA.RI.9-10.8']
    ]
  });
  addClassifySet({
    id: 'cls-ela-10-info', codePrefix: 'CLS.ELA10.I1', subject: 'ela', grade: '9–10', domain: 'Informational Passage',
    title: 'Classify Gr 9–10 ELA (Informational): Public Ferry Schedules',
    standard: 'CCSS.ELA.RI.9-10.5', skill: 'Analyzing how data and structure build an argument',
    passage: {
      title: 'The Economics of Public Ferry Schedules',
      genre: 'Informational',
      text: 'At first glance, running a 10:30 p.m. ferry with only fourteen passengers appears fiscally irresponsible. Fuel and crew wages for that single crossing exceed ticket revenue by nearly four hundred dollars. Yet transit planners warn against evaluating late-night runs in isolation. When an island line eliminated its final evening boat during a 2023 budget cut, daytime ridership dropped 11 percent over the next quarter. Hospital aides, restaurant cooks, and high-school athletes could no longer rely on returning home after late shifts or away games, forcing families to buy second cars or relocate to the mainland.'
    },
    rows: [
      [1, 'What happened to daytime ferry ridership after the final evening boat was cut in 2023? | It rose by 14 percent | *It dropped by 11 percent over the next quarter | It stayed completely unchanged | Only tourists continued riding', 'The fourth sentence states daytime ridership dropped 11 percent.', 'CCSS.ELA.RI.9-10.1'],
      [2, 'Why does the author open with the $400 deficit of the 10:30 p.m. run? | To prove late-night ferries should be canceled immediately | *To acknowledge the obvious accounting objection before showing the hidden system-wide cost | To argue that crew wages are too high | To show fourteen passengers is full capacity', 'Opening with the strongest counter-observation makes the subsequent systems argument more persuasive.', 'CCSS.ELA.RI.9-10.5'],
      [2, 'What causal mechanism connects canceling a night boat to losing daytime passengers? | The boat engines broke down during the day | Mainland parking lots closed at noon | *Commuters who might miss the last boat stop using the ferry for morning trips too | Ticket prices quadrupled for daytime riders', 'Without a guaranteed evening return, riders abandon the ferry for their entire daily commute.', 'CCSS.ELA.RI.9-10.3'],
      [3, 'Which additional piece of evidence would best test the transit planners’ claim across other ferry routes? | Testimonials from ferry captains who enjoy evening views | The average age of cars parked on the mainland | *Multi-quarter ridership and total revenue comparisons on routes that restored late-evening crossings | A list of menu prices at island restaurants', 'Longitudinal ridership and total-system revenue data before and after schedule changes directly test the claim.', 'CCSS.ELA.RI.9-10.8']
    ]
  });
  addClassifySet({
    id: 'cls-ela-11-lit', codePrefix: 'CLS.ELA11.L1', subject: 'ela', grade: '11–12', domain: 'Literary Passage',
    title: 'Classify Gr 11–12 ELA (Literary): Last Winter at the Quarry',
    standard: 'CCSS.ELA.RL.11-12.5', skill: 'Analyzing narrative structure, tone, and imagery in literature',
    passage: {
      title: 'Last Winter at the Quarry',
      genre: 'Literary',
      text: 'Long after the cranes were dismantled, the quarry kept its own calendar. In November, rain filled the stepped granite benches until the pit resembled an amphitheater flooded for an absent audience. By January, black ice locked the surface so flat that wind skated across it without leaving a ripple. Residents who had once cursed the noon blasting now walked the rim on Sundays, pointing out where their grandparents had cut curbstones for distant cities. Nothing new left the pit anymore, yet the town measured its seasons by how light struck the stone.'
    },
    rows: [
      [1, 'What comparison does the narrator use for the flooded November quarry? | A frozen highway | *An amphitheater flooded for an absent audience | A busy shipyard dock | A crumbling brick factory', 'The second sentence compares the stepped benches filled with rain to an amphitheater.', 'CCSS.ELA.RL.11-12.1'],
      [2, 'How does the shift from "cursed the noon blasting" to "walked the rim on Sundays" develop the passage’s tone? | It turns the tone bitter and resentful toward city builders | *It creates an elegiac, reflective contrast between noisy industry and quiet remembrance | It adds comic relief to a dangerous winter storm | It argues that blasting should resume immediately', 'The contrast marks how time transforms an industrial disruption into shared civic memory.', 'CCSS.ELA.RL.11-12.4'],
      [2, 'What structural pattern organizes the middle sentences of the excerpt? | A legal debate between two town officials | *Seasonal progression from November rain to January ice reinforcing "its own calendar" | Flashbacks to five different cities | A step-by-step manual for cutting granite', 'November rain and January ice concretize the opening claim that the quarry keeps its own calendar.', 'CCSS.ELA.RL.11-12.5'],
      [3, 'What paradox does the final sentence leave with the reader? | The town forgot where the quarry was located | Granite dissolves in winter rainwater | *Although the quarry produces no physical goods, it continues to orient and anchor community life | Wind cannot blow across flat ice', '"Nothing new left the pit anymore, yet the town measured its seasons..." pairs economic end with enduring meaning.', 'CCSS.ELA.RL.11-12.5']
    ]
  });
  addClassifySet({
    id: 'cls-ela-11-info', codePrefix: 'CLS.ELA11.I1', subject: 'ela', grade: '11–12', domain: 'Informational Passage',
    title: 'Classify Gr 11–12 ELA (Informational): Community Air Sensors',
    standard: 'CCSS.ELA.RI.11-12.6', skill: 'Analyzing rhetorical purpose, methodology, and evidence',
    passage: {
      title: 'Open-Source Air Sensors in Neighborhood Advocacy',
      genre: 'Informational',
      text: 'Official state air-monitoring stations are calibrated to laboratory precision, yet a single rooftop unit may be asked to represent forty square miles of diverse terrain. When high school chemistry classes near a freight corridor deployed twenty low-cost particulate sensors, their raw readings were noisier than regulatory monitors—sometimes drifting during humid fog. Rather than overstating their gadgets as legal replacements, the students co-located three sensors beside the state station for two weeks, documented the humidity bias, and used the adjusted network to pinpoint exact idling hours that state averages had masked.'
    },
    rows: [
      [1, 'What limitation of official state air-monitoring stations does the author identify? | They are never calibrated accurately | *Too few stations cover large, varied geographic areas, masking localized spikes | They cannot operate during winter months | They measure only indoor classroom air', 'The first sentence notes one rooftop station may represent forty square miles.', 'CCSS.ELA.RI.11-12.1'],
      [2, 'Why did the students place three low-cost sensors beside the official state station for two weeks? | To prove the state monitor was broken | To avoid taking measurements near the freight corridor | *To characterize and correct for sensor drift and humidity bias against a reference standard | To replace the state agency’s rooftop equipment', 'Co-location calibrates low-cost devices so local patterns can be interpreted responsibly.', 'CCSS.ELA.RI.11-12.3'],
      [2, 'How does acknowledging sensor noise and humidity drift strengthen the author’s credibility? | *It avoids exaggerated claims and shows rigorous scientific reasoning about tool limits | It persuades readers to discard all student measurements | It shifts blame onto humid coastal weather | It proves low-cost sensors are more accurate than lab instruments', 'Conceding measurement limits while detailing calibration builds ethos and analytical precision.', 'CCSS.ELA.RI.11-12.6'],
      [3, 'Which overarching argument about civic science best fits the passage? | Uncalibrated citizen data should replace regulatory standards immediately | Only federal laboratories can observe neighborhood pollution | *Transparent calibration lets community sensor networks complement—not replace—regulatory monitors by revealing hyper-local patterns | Humidity makes outdoor particulate monitoring impossible', 'The passage models complementary civic science grounded in honest co-location calibration.', 'CCSS.ELA.RI.11-12.2']
    ]
  });

  /* ---- B. Secondary Math Classify Sets (10 sets × 4 = 40 items) ---- */
  addClassifySet({
    id: 'cls-math-a1-lin', codePrefix: 'CLS.A1.LIN', subject: 'math', grade: 'Algebra 1', domain: 'Algebra 1 · Linear Systems',
    title: 'Classify Algebra 1: Linear Systems & Rate of Change',
    standard: 'CCSS.MATH.HSA.REI.C.6', skill: 'Solving systems of linear equations and interpreting rates',
    rows: [
      [1, 'Find the solution (x, y) to the system: y = 2x + 1 and y = x + 5. | (3, 7) | *(4, 9) | (5, 10) | (2, 5)', 'Set 2x + 1 = x + 5 to get x = 4, then y = 4 + 5 = 9.', 'CCSS.MATH.HSA.REI.C.6'],
      [2, 'Solve the system by elimination: 3x + 2y = 16 and x − 2y = 0. What is x? | 2 | 3 | *4 | 8', 'Add the two equations: 4x = 16, so x = 4 (and y = 2).', 'CCSS.MATH.HSA.REI.C.6'],
      [2, 'Plan A charges $15 plus $2 per ride. Plan B charges $5 per ride with no fee. After how many rides do both plans cost the same? | *5 rides | 3 rides | 6 rides | 10 rides', 'Solve 15 + 2r = 5r → 3r = 15 → r = 5 rides ($25 each).', 'CCSS.MATH.HSA.REI.C.6'],
      [3, 'A linear system consists of 2x − y = 4 and 4x − 2y = 10. How many solutions does it have? | Infinitely many | Exactly one at (2, 0) | Exactly two | *No solution (parallel lines)', 'Multiplying the first equation by 2 gives 4x − 2y = 8 ≠ 10, so the lines are parallel and distinct.', 'CCSS.MATH.HSA.REI.C.6']
    ]
  });
  addClassifySet({
    id: 'cls-math-a1-quad', codePrefix: 'CLS.A1.QUD', subject: 'math', grade: 'Algebra 1', domain: 'Algebra 1 · Quadratics',
    title: 'Classify Algebra 1: Quadratics, Vertex & Factoring',
    standard: 'CCSS.MATH.HSA.REI.B.4', skill: 'Factoring, vertex form, and interpreting quadratic functions',
    rows: [
      [1, 'What are the x-intercepts of f(x) = (x − 4)(x + 7)? | *x = 4 and x = −7 | x = −4 and x = 7 | x = 4 and x = 7 | x = −4 and x = −7', 'Setting each factor to zero yields x = 4 and x = −7.', 'CCSS.MATH.HSF.IF.C.8'],
      [2, 'What is the vertex of the parabola g(x) = (x − 3)² + 5? | (−3, 5) | *(3, 5) | (3, −5) | (5, 3)', 'In vertex form a(x − h)² + k, the vertex is (h, k) = (3, 5).', 'CCSS.MATH.HSF.IF.C.8'],
      [2, 'A ball’s height in feet after t seconds is h(t) = −16t² + 48t. After how many seconds does it hit the ground (h = 0, t > 0)? | 1.5 s | 2 s | *3 s | 4 s', 'Factor −16t(t − 3) = 0 to get t = 0 (launch) and t = 3 seconds.', 'CCSS.MATH.HSA.REI.B.4'],
      [3, 'For 2x² + 5x + k = 0 to have exactly one real solution, what must the discriminant b² − 4ac equal? | Greater than 0 | Less than 0 | Equal to 25 | *Equal to 0 (giving k = 25/8)', 'One repeated real root occurs when b² − 4ac = 25 − 8k = 0, so k = 25/8.', 'CCSS.MATH.HSA.REI.B.4']
    ]
  });
  addClassifySet({
    id: 'cls-math-a1-func', codePrefix: 'CLS.A1.FNC', subject: 'math', grade: 'Algebra 1', domain: 'Algebra 1 · Functions & Exponentials',
    title: 'Classify Algebra 1: Functions, Domain & Exponential Models',
    standard: 'CCSS.MATH.HSF.IF.A.2', skill: 'Evaluating functions and modeling exponential growth/decay',
    rows: [
      [1, 'If f(x) = 3x² − 4x + 1, what is f(−2)? | −19 | 5 | *21 | 13', '3(4) − 4(−2) + 1 = 12 + 8 + 1 = 21.', 'CCSS.MATH.HSF.IF.A.2'],
      [2, 'A bacteria colony starts with 400 cells and triples every hour. Which function models the count P(t) after t hours? | *P(t) = 400 · 3^t | P(t) = 400 + 3t | P(t) = 3 · 400^t | P(t) = 400 · (1.3)^t', 'Initial value 400 multiplied by growth factor 3 for each hour t gives 400 · 3^t.', 'CCSS.MATH.HSF.LE.A.2'],
      [2, 'A car bought for $20,000 depreciates by 15% per year: V(t) = 20000(0.85)^t. What does 0.85 represent? | The car loses 85% of its value each year | *The car retains 85% of its value from the prior year | The car loses $85 per year | The car reaches $0 in 0.85 years', '100% − 15% = 85% = 0.85 remains each year.', 'CCSS.MATH.HSF.LE.B.5'],
      [3, 'For f(x) = 2x + 3 and g(x) = 2^x, which statement is true as x increases past x = 4? | Linear f(x) eventually exceeds exponential g(x) | Both functions grow at the same constant rate | *Exponential g(x) grows faster and stays greater than linear f(x) for all x ≥ 4 | They intersect again at x = 10', 'At x = 4, f(4) = 11 and g(4) = 16; exponential growth outpaces linear growth thereafter.', 'CCSS.MATH.HSF.LE.A.3']
    ]
  });
  addClassifySet({
    id: 'cls-math-a1-ineq', codePrefix: 'CLS.A1.INQ', subject: 'math', grade: 'Algebra 1', domain: 'Algebra 1 · Inequalities',
    title: 'Classify Algebra 1: Linear Inequalities & Constraints',
    standard: 'CCSS.MATH.HSA.REI.B.3', skill: 'Solving inequalities and modeling real-world constraints',
    rows: [
      [1, 'Solve −3x + 5 ≤ 17. | x ≤ −4 | *x ≥ −4 | x ≤ 4 | x ≥ 4', 'Subtract 5 to get −3x ≤ 12, then divide by −3 and reverse the sign: x ≥ −4.', 'CCSS.MATH.HSA.REI.B.3', { type: 'number-line', ticks: ['-6', '-5', '-4', '-3', '-2', '-1'], mark: 2, markLabel: 'x ≥ −4', label: 'Number line marking −4 for inequality x greater than or equal to −4' }],
      [2, 'A club has $120 to buy pizzas ($14 each) and drinks ($3 each). Which inequality models buying p pizzas and d drinks? | *14p + 3d ≤ 120 | 14p + 3d ≥ 120 | 3p + 14d ≤ 120 | 17(p + d) ≤ 120', 'Total cost 14p + 3d cannot exceed the $120 budget.', 'CCSS.MATH.HSA.CED.A.3'],
      [2, 'Which point lies in the solution set of y > 2x − 1? | (3, 4) | (2, 3) | *(1, 4) | (4, 5)', 'Check (1, 4): 4 > 2(1) − 1 = 1 is true. All other points satisfy y ≤ 2x − 1.', 'CCSS.MATH.HSA.REI.D.12'],
      [3, 'A baker must make at least 12 loaves (x + y ≥ 12) using at most 30 cups of flour (2x + 3y ≤ 30). Which pair (x, y) satisfies both constraints? | (4, 8) | (5, 7) | (2, 10) | *(9, 4)', 'Check (9, 4): 9 + 4 = 13 ≥ 12 and 2(9) + 3(4) = 18 + 12 = 30 ≤ 30.', 'CCSS.MATH.HSA.CED.A.3']
    ]
  });
  addClassifySet({
    id: 'cls-math-geo-cong', codePrefix: 'CLS.GEO.CNG', subject: 'math', grade: 'Geometry', domain: 'Geometry · Congruence & Transformations',
    title: 'Classify Geometry: Triangle Congruence & Rigid Motions',
    standard: 'CCSS.MATH.HSG.CO.B.8', skill: 'Applying rigid transformations and triangle congruence criteria',
    rows: [
      [1, 'Point A(3, −2) is reflected across the y-axis. What are the coordinates of A′? | (3, 2) | *(−3, −2) | (−3, 2) | (−2, 3)', 'Reflecting across the y-axis negates x and preserves y: (−3, −2).', 'CCSS.MATH.HSG.CO.A.5'],
      [2, 'Which combination of parts is NOT sufficient by itself to prove two triangles congruent? | SSS | SAS | *AAA | ASA', 'Three matching angles (AAA) prove similarity, not congruence, because side lengths can scale.', 'CCSS.MATH.HSG.CO.B.8'],
      [2, 'In triangles ABC and DEF, AB = DE, BC = EF, and ∠B = ∠E. Which theorem proves △ABC ≅ △DEF? | *SAS | AAS | HL | SSS', 'Two pairs of sides and their included angle satisfy Side-Angle-Side (SAS).', 'CCSS.MATH.HSG.CO.B.8'],
      [3, 'A triangle is translated by (x + 4, y − 1) and then rotated 90° counterclockwise about the origin. Which property is guaranteed unchanged? | The orientation of every edge relative to the x-axis | The coordinates of the centroid | The slopes of the sides | *All side lengths and interior angle measures', 'Translations and rotations are rigid isometries that preserve distance and angle measure.', 'CCSS.MATH.HSG.CO.B.6']
    ]
  });
  addClassifySet({
    id: 'cls-math-geo-pyth', codePrefix: 'CLS.GEO.PYT', subject: 'math', grade: 'Geometry', domain: 'Geometry · Pythagorean & Similarity',
    title: 'Classify Geometry: Pythagorean Theorem, Distance & Similarity',
    standard: 'CCSS.MATH.HSG.SRT.B.5', skill: 'Using Pythagorean theorem, coordinate distance, and triangle similarity',
    rows: [
      [1, 'A right triangle has legs of length 9 cm and 12 cm. What is the length of its hypotenuse? | 14 cm | *15 cm | 18 cm | 21 cm', '√(9² + 12²) = √(81 + 144) = √225 = 15 cm.', 'CCSS.MATH.HSG.SRT.C.8'],
      [2, 'What is the distance between P(−1, 2) and Q(5, 10) in the coordinate plane? | *10 units | 8 units | 12 units | 14 units', 'Δx = 6 and Δy = 8, so d = √(6² + 8²) = √100 = 10.', 'CCSS.MATH.HSG.GPE.B.7'],
      [2, 'Two similar triangles have a scale factor of 3:5. If a side of the smaller triangle is 12 m, what is the corresponding side of the larger triangle? | 15 m | 18 m | *20 m | 24 m', 'Scale 12 m by the ratio 5/3: 12 × (5/3) = 20 m.', 'CCSS.MATH.HSG.SRT.B.5'],
      [3, 'A 13-foot ladder leans against a wall with its base 5 feet from the wall. If the base slides out to 12 feet from the wall, how far down the wall does the top drop? | 5 ft | 8 ft | 12 ft | *7 ft', 'Initially height = √(13² − 5²) = 12 ft; after sliding, height = √(13² − 12²) = 5 ft; drop = 12 − 5 = 7 ft.', 'CCSS.MATH.HSG.SRT.C.8']
    ]
  });
  addClassifySet({
    id: 'cls-math-geo-trig', codePrefix: 'CLS.GEO.TRG', subject: 'math', grade: 'Geometry', domain: 'Geometry · Right-Triangle Trigonometry',
    title: 'Classify Geometry: Right-Triangle Trigonometry',
    standard: 'CCSS.MATH.HSG.SRT.C.8', skill: 'Applying sine, cosine, and tangent ratios in right triangles',
    rows: [
      [1, 'In a right triangle with legs 5 and 12 and hypotenuse 13, what is sin(θ) for the angle opposite the side of length 5? | 12/13 | *5/13 | 5/12 | 13/5', 'Sine equals opposite over hypotenuse: 5/13.', 'CCSS.MATH.HSG.SRT.C.6'],
      [2, 'In right triangle XYZ with right angle at Z, if sin(X) = 0.6, what is cos(Y)? | *0.6 | 0.4 | 0.8 | 1.6', 'Acute angles X and Y are complementary, so cos(Y) = sin(X) = 0.6.', 'CCSS.MATH.HSG.SRT.C.7'],
      [2, 'A ramp rises at a 30° angle with a hypotenuse length of 20 feet. Using sin(30°) = 0.5, how high is the top of the ramp? | 5 ft | 8 ft | *10 ft | 17.3 ft', 'Height = 20 · sin(30°) = 20 × 0.5 = 10 feet.', 'CCSS.MATH.HSG.SRT.C.8'],
      [3, 'Standing 40 m from a flagpole, an observer measures a 45° angle of elevation from eye level (1.6 m above ground). How tall is the flagpole (tan 45° = 1)? | 40.0 m | 38.4 m | 45.0 m | *41.6 m', 'Opposite side = 40 · tan(45°) = 40 m, plus eye height 1.6 m gives 41.6 m.', 'CCSS.MATH.HSG.SRT.C.8']
    ]
  });
  addClassifySet({
    id: 'cls-math-stat-dist', codePrefix: 'CLS.STA.DST', subject: 'math', grade: 'Probability & Statistics', domain: 'Statistics · Center, Spread & Outliers',
    title: 'Classify Statistics: Center, Spread & Outliers',
    standard: 'CCSS.MATH.HSS.ID.A.3', skill: 'Comparing mean, median, IQR, and standard deviation',
    rows: [
      [1, 'Find the median of the quiz scores: 72, 78, 81, 85, 94. | 78 | *81 | 82 | 85', 'In the ordered set of 5 values, the middle (3rd) value is 81.', 'CCSS.MATH.HSS.ID.A.2'],
      [2, 'A data set has values 10, 12, 13, 14, 15, and a single extreme outlier of 98 is added. Which measure of center changes MORE? | *The mean increases sharply while the median shifts only slightly | The median jumps more than the mean | Neither measure changes | Both decrease', 'The mean includes the extreme value 98 directly, whereas the median is resistant to outliers.', 'CCSS.MATH.HSS.ID.A.3'],
      [2, 'Class A and Class B both have a mean of 80. Class A has standard deviation 3.1; Class B has standard deviation 11.4. What does this indicate? | Class B scored higher on average | Class A has more students | *Class A’s scores cluster more tightly around 80 than Class B’s | Class B has no scores above 80', 'A smaller standard deviation means values are packed closer to the mean.', 'CCSS.MATH.HSS.ID.A.2'],
      [3, 'For a strongly right-skewed income distribution, which pair of summary statistics best describes typical value and spread? | Mean and range | Mean and standard deviation | Mode and maximum | *Median and interquartile range (IQR)', 'Median and IQR resist skew and high outliers better than mean and standard deviation.', 'CCSS.MATH.HSS.ID.A.3']
    ]
  });
  addClassifySet({
    id: 'cls-math-stat-reg', codePrefix: 'CLS.STA.REG', subject: 'math', grade: 'Probability & Statistics', domain: 'Statistics · Linear Models & Correlation',
    title: 'Classify Statistics: Scatterplots, Regression & Correlation',
    standard: 'CCSS.MATH.HSS.ID.C.9', skill: 'Interpreting regression lines, residuals, and correlation vs. causation',
    rows: [
      [1, 'A line of best fit for study hours x and quiz score y is ŷ = 58 + 7.5x. What does the slope 7.5 predict? | A student who studies 0 hours scores 7.5 | *Each additional study hour is associated with a predicted 7.5-point increase | Studying 7.5 hours guarantees a score of 58 | Every student gains exactly 7.5 points', 'The slope represents the predicted change in y per 1-unit increase in x.', 'CCSS.MATH.HSS.ID.C.7'],
      [2, 'Using ŷ = 58 + 7.5x, a student studies 4 hours and actually scores 92. What is the residual (actual − predicted)? | *+4 points | −4 points | +88 points | −88 points', 'Predicted ŷ = 58 + 7.5(4) = 88; residual = 92 − 88 = +4.', 'CCSS.MATH.HSS.ID.B.6'],
      [2, 'Which correlation coefficient r indicates the strongest linear relationship? | r = 0.72 | r = 0.15 | *r = −0.91 | r = −0.40', 'Strength depends on |r|; |−0.91| = 0.91 is closest to 1.', 'CCSS.MATH.HSS.ID.C.8'],
      [3, 'Ice cream sales and lifeguards on duty show a correlation of r = 0.89 across 12 months. What is the strongest statistical conclusion? | Buying ice cream causes beaches to hire lifeguards | Hiring lifeguards causes people to buy ice cream | The correlation is too weak to notice | *Both variables likely rise together due to a confounding variable such as warm summer weather', 'Strong observational correlation does not establish causation when a lurking variable explains both.', 'CCSS.MATH.HSS.ID.C.9']
    ]
  });
  addClassifySet({
    id: 'cls-math-stat-prob', codePrefix: 'CLS.STA.PRB', subject: 'math', grade: 'Probability & Statistics', domain: 'Statistics · Conditional Probability',
    title: 'Classify Statistics: Two-Way Tables & Conditional Probability',
    standard: 'CCSS.MATH.HSS.CP.A.4', skill: 'Computing conditional probabilities and testing independence',
    rows: [
      [1, 'In a survey of 100 students, 60 take bus and 40 walk. Of the 60 bus riders, 15 arrive early. What is P(Early | Bus)? | 15/100 (15%) | *15/60 (25%) | 60/100 (60%) | 15/40 (37.5%)', 'Conditioning on Bus restricts the denominator to the 60 bus riders: 15/60 = 0.25.', 'CCSS.MATH.HSS.CP.A.4'],
      [2, 'Events A and B have P(A) = 0.4, P(B) = 0.5, and P(A and B) = 0.2. Are A and B independent? | *Yes, because P(A) · P(B) = 0.4 × 0.5 = 0.2 = P(A and B) | No, because P(A) ≠ P(B) | No, because 0.4 + 0.5 ≠ 1 | Cannot be determined', 'Independence holds exactly when P(A and B) = P(A) · P(B).', 'CCSS.MATH.HSS.CP.A.2'],
      [2, 'A bag holds 3 red, 5 blue, and 2 green marbles. One marble is drawn. What is P(red or green)? | 6/100 | 3/10 | *5/10 (1/2) | 7/10', 'Mutually exclusive outcomes add: (3 + 2)/10 = 5/10 = 1/2.', 'CCSS.MATH.HSS.CP.B.7'],
      [3, 'In a club of 80 students, 48 play soccer, 32 play band, and 16 do both. What is P(Soccer or Band)? | 80/80 (100%) | 48/80 (60%) | 96/80 | *64/80 (80%)', 'Use the addition rule: (48 + 32 − 16)/80 = 64/80 = 80%.', 'CCSS.MATH.HSS.CP.B.7']
    ]
  });

  /* ---- C. High School Science Classify Sets — NGSS Tagged (10 sets × 4 = 40 items) ---- */
  addClassifySet({
    id: 'cls-sci-bio-cell', codePrefix: 'CLS.BIO.CEL', subject: 'science', grade: '9–12', domain: 'HS Biology · Cellular Energetics',
    title: 'Classify HS Biology: Photosynthesis & Cellular Respiration',
    standard: 'NGSS.HS-LS1-5', skill: 'Modeling energy and matter transformations in cells',
    rows: [
      [1, 'During photosynthesis, chloroplasts use light energy to convert carbon dioxide and water into which primary products? | Lactic acid and nitrogen | *Glucose (sugars) and oxygen | Carbon monoxide and ATP only | Starch and carbon dioxide', 'Photosynthesis transforms CO₂ and H₂O into carbohydrate molecules and O₂.', 'NGSS.HS-LS1-5'],
      [2, 'How are photosynthesis and cellular respiration coupled in an aquatic plant jar kept in sunlight? | *Oxygen and glucose from photosynthesis fuel respiration, while CO₂ from respiration feeds photosynthesis | Both processes occur only in complete darkness | Cellular respiration produces sunlight for chloroplasts | Plants perform photosynthesis and never perform cellular respiration', 'The outputs of each pathway serve as inputs for the other, cycling carbon and oxygen.', 'NGSS.HS-LS1-7'],
      [2, 'A sealed flask containing yeast and sugar water warms slightly and produces gas bubbles with no oxygen present. What process explains this? | Photosynthesis | Aerobic combustion | *Anaerobic fermentation breaking down sugar and releasing CO₂ and heat | Nuclear decay', 'Yeast ferment glucose anaerobically, generating ATP, thermal energy, and CO₂ bubbles.', 'NGSS.HS-LS1-7'],
      [3, 'Aquatic Elodea plants in bright light release 24 O₂ bubbles/min, whereas in dim light they release 4 bubbles/min. If temperature is held constant, what is the strongest conclusion? | Light destroys oxygen molecules | Temperature caused the bubble drop | Carbon dioxide is unnecessary in bright light | *Lower light intensity limited the rate of light-dependent photosynthetic reactions', 'Controlling temperature isolates light intensity as the limiting factor on photosynthetic O₂ output.', 'NGSS.HS-LS1-5']
    ]
  });
  addClassifySet({
    id: 'cls-sci-bio-gen', codePrefix: 'CLS.BIO.GEN', subject: 'science', grade: '9–12', domain: 'HS Biology · DNA & Genetics',
    title: 'Classify HS Biology: DNA, Proteins & Genetic Variation',
    standard: 'NGSS.HS-LS1-1', skill: 'Connecting DNA sequence to protein structure and heritable variation',
    rows: [
      [1, 'What is the direct role of messenger RNA (mRNA) during protein synthesis? | Replicating the entire chromosome | *Carrying codon instructions from nuclear DNA to ribosomes for amino acid assembly | Digesting damaged proteins | Pumping ions across the cell membrane', 'mRNA transcribes gene information in the nucleus and directs translation at ribosomes.', 'NGSS.HS-LS1-1'],
      [2, 'A single base substitution changes a codon to a STOP codon midway through a gene. What is the most likely effect on the protein? | *A truncated, likely nonfunctional protein is produced | The amino acid chain doubles in length | The ribosome skips the gene completely without starting | No change can ever occur from one base change', 'A premature stop (nonsense) mutation halts translation early, altering protein folding and function.', 'NGSS.HS-LS1-1'],
      [2, 'Which process during meiosis creates new combinations of alleles on homologous chromosomes before gametes form? | Binary fission | Mitosis | *Crossing over and independent assortment | Translation at ribosomes', 'Meiotic crossing over and independent assortment shuffle parental alleles into novel gamete combinations.', 'NGSS.HS-LS3-2'],
      [3, 'Why can a skin-cell DNA mutation caused by UV light harm an individual yet NOT be passed to their children? | UV mutations repair themselves automatically before birth | *Only mutations occurring in germ-line cells (sperm or egg) are transmitted to offspring | Skin cells contain RNA instead of DNA | Chromosomes are not copied during reproduction', 'Somatic mutations affect body tissues only; heritable traits require germ-line transmission.', 'NGSS.HS-LS3-2']
    ]
  });
  addClassifySet({
    id: 'cls-sci-bio-eco', codePrefix: 'CLS.BIO.ECO', subject: 'science', grade: '9–12', domain: 'HS Biology · Ecosystems',
    title: 'Classify HS Biology: Carrying Capacity & Biodiversity',
    standard: 'NGSS.HS-LS2-1', skill: 'Analyzing carrying capacity, trophic pyramids, and ecosystem stability',
    rows: [
      [1, 'In an energy pyramid, producers capture 10,000 kcal of energy. Using the 10% rule, approximately how much energy reaches secondary consumers? | 1,000 kcal | *100 kcal | 10 kcal | 5,000 kcal', 'Primary consumers receive ~1,000 kcal and secondary consumers ~100 kcal; most energy dissipates as heat.', 'NGSS.HS-LS2-4'],
      [2, 'A deer herd grows rapidly after predators are removed, then crashes sharply two winters later. Which concept best explains the crash? | *The population overshot carrying capacity, depleting winter forage | Carrying capacity increases forever without predators | Deer stopped reproducing immediately when predators left | Genetic mutations eliminated all grass species', 'Overshooting available food resources causes starvation and a sharp drop back toward carrying capacity.', 'NGSS.HS-LS2-1'],
      [2, 'Why do wetlands with higher native plant diversity generally recover faster after a flood than single-species plantings? | Diverse plants never require sunlight | Floodwater avoids diverse plots | *Different species tolerate different water depths and soil conditions, preserving ecosystem functions | Monocultures have deeper concrete barriers', 'Functional redundancy across diverse species buffers an ecosystem against disturbance.', 'NGSS.HS-LS2-6'],
      [3, 'Removing sea otters from a kelp forest causes sea urchin populations to explode and kelp beds to vanish. What ecological role did sea otters play? | Primary producer | Decomposer | Invasive competitor | *Keystone predator regulating herbivore pressure on the foundation species', 'A keystone predator exerts a disproportionate stabilizing effect across trophic levels.', 'NGSS.HS-LS2-6']
    ]
  });
  addClassifySet({
    id: 'cls-sci-chem-atom', codePrefix: 'CLS.CHM.ATM', subject: 'science', grade: '9–12', domain: 'HS Chemistry · Structure & Bonding',
    title: 'Classify HS Chemistry: Periodic Trends & Chemical Bonding',
    standard: 'NGSS.HS-PS1-1', skill: 'Predicting bonding and reactivity from valence electrons',
    rows: [
      [1, 'Elements in Group 17 (halogens, such as F and Cl) have how many valence electrons? | 1 | *7 | 2 | 8', 'Group 17 elements carry 7 valence electrons and readily gain 1 electron to achieve a full octet.', 'NGSS.HS-PS1-1'],
      [2, 'Sodium (Group 1 metal) reacts with chlorine (Group 17 nonmetal) to form NaCl. What type of bond forms? | *Ionic bond via transfer of one valence electron from Na to Cl | Nonpolar covalent bond sharing two electrons equally | Metallic bond among sodium atoms | Hydrogen bond between neutral molecules', 'Large electronegativity difference leads to electron transfer and electrostatic attraction between Na⁺ and Cl⁻.', 'NGSS.HS-PS1-2'],
      [2, 'Why does water (H₂O, molar mass 18 g/mol) boil at 100°C whereas methane (CH₄, molar mass 16 g/mol) boils at −161°C? | Water has a much larger atomic radius | Methane forms ionic crystals | *Polar O–H bonds create strong intermolecular hydrogen bonding in water | Water molecules are held together by nuclear forces', 'Strong intermolecular hydrogen bonds require far more thermal energy to overcome than London forces in CH₄.', 'NGSS.HS-PS1-3'],
      [3, 'An unknown element forms a 2+ ion and reacts vigorously with water to produce H₂ gas. Which periodic group does it most likely belong to? | Group 18 (noble gases) | Group 17 (halogens) | Group 14 (carbon group) | *Group 2 (alkaline earth metals)', 'Group 2 metals have 2 valence electrons and typically form M²⁺ cations.', 'NGSS.HS-PS1-1']
    ]
  });
  addClassifySet({
    id: 'cls-sci-chem-stoich', codePrefix: 'CLS.CHM.STC', subject: 'science', grade: '9–12', domain: 'HS Chemistry · Stoichiometry',
    title: 'Classify HS Chemistry: Conservation of Mass & Stoichiometry',
    standard: 'NGSS.HS-PS1-7', skill: 'Balancing chemical equations and using mole ratios',
    rows: [
      [1, 'Which coefficients balance the synthesis of water: __H₂ + __O₂ → __H₂O? | 1, 1, 1 | *2, 1, 2 | 2, 2, 2 | 1, 2, 2', '2 H₂ + 1 O₂ → 2 H₂O conserves 4 H atoms and 2 O atoms on both sides.', 'NGSS.HS-PS1-7'],
      [2, 'In 2 H₂ + O₂ → 2 H₂O, how many moles of H₂O form from 3.0 moles of O₂ with excess H₂? | *6.0 moles | 1.5 moles | 3.0 moles | 9.0 moles', 'The mole ratio is 2 mol H₂O per 1 mol O₂: 3.0 × 2 = 6.0 moles.', 'NGSS.HS-PS1-7'],
      [2, 'When 12.0 g of carbon reacts completely with 32.0 g of oxygen in a closed vessel to form CO₂, what mass of CO₂ is produced? | 20.0 g | 32.0 g | *44.0 g | 88.0 g', 'By conservation of mass, 12.0 g + 32.0 g = 44.0 g of CO₂.', 'NGSS.HS-PS1-7'],
      [3, 'In N₂ + 3 H₂ → 2 NH₃, a flask contains 2 moles of N₂ and 3 moles of H₂. Which reactant is limiting and how many moles of NH₃ can form? | N₂ is limiting; 4 moles NH₃ | Neither is limiting; 5 moles NH₃ | N₂ is limiting; 2 moles NH₃ | *H₂ is limiting; 2 moles NH₃ form with 1 mole N₂ left over', '3 moles of H₂ require only 1 mole of N₂ and yield 2 moles of NH₃.', 'NGSS.HS-PS1-7']
    ]
  });
  addClassifySet({
    id: 'cls-sci-chem-rate', codePrefix: 'CLS.CHM.RAT', subject: 'science', grade: '9–12', domain: 'HS Chemistry · Kinetics & Equilibrium',
    title: 'Classify HS Chemistry: Reaction Rates & Equilibrium',
    standard: 'NGSS.HS-PS1-5', skill: 'Applying collision theory and Le Chatelier’s principle',
    rows: [
      [1, 'According to collision theory, why does raising temperature generally speed up a chemical reaction? | It decreases total reactant mass | *Particles move faster, colliding more frequently and with greater energy than activation energy | It permanently removes all products | It lowers reactant concentration', 'Higher kinetic energy increases both collision frequency and the fraction exceeding activation energy.', 'NGSS.HS-PS1-5'],
      [2, 'Why does powdered calcium carbonate react faster with acid than a solid marble chip of equal mass? | *Powder exposes far greater surface area for acid collisions | Powder has a higher chemical formula mass | Marble chips cannot react with acids | Powder lowers the temperature of the acid', 'Greater exposed surface area increases collision rate per second.', 'NGSS.HS-PS1-5'],
      [2, 'For the equilibrium N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) + heat, adding extra H₂ gas causes the system to shift in which direction? | Left toward N₂ | Stops reacting altogether | *Right toward NH₃ to consume part of the added H₂ | Upward into a plasma state', 'By Le Chatelier’s principle, adding a reactant drives the forward reaction to re-establish equilibrium.', 'NGSS.HS-PS1-6'],
      [3, 'A catalyst speeds up a reversible reaction. How does it affect the reaction pathway? | It increases activation energy | It makes reactants weigh more | It shifts equilibrium permanently to 100% products | *It lowers the activation energy barrier for both forward and reverse reactions without being consumed', 'A catalyst provides an alternative lower-energy pathway and speeds approach to equilibrium.', 'NGSS.HS-PS1-5']
    ]
  });
  addClassifySet({
    id: 'cls-sci-phys-force', codePrefix: 'CLS.PHY.FRC', subject: 'science', grade: '9–12', domain: 'HS Physics · Forces & Momentum',
    title: 'Classify HS Physics: Newton’s Laws, Momentum & Impulse',
    standard: 'NGSS.HS-PS2-1', skill: 'Analyzing force, acceleration, momentum conservation, and impulse',
    rows: [
      [1, 'A net force of 24 N acts on a 6 kg cart on a frictionless track. What is its acceleration? | 2 m/s² | *4 m/s² | 18 m/s² | 144 m/s²', 'By Newton’s second law, a = F/m = 24 N ÷ 6 kg = 4 m/s².', 'NGSS.HS-PS2-1'],
      [2, 'A 2 kg puck moving at 5 m/s collides and sticks to an identical stationary 2 kg puck on frictionless ice. What is their combined speed? | *2.5 m/s | 5.0 m/s | 10.0 m/s | 0 m/s', 'Total momentum = 2 × 5 = 10 kg·m/s; divided by combined mass 4 kg gives 2.5 m/s.', 'NGSS.HS-PS2-2'],
      [2, 'How do bicycle helmets and car airbags reduce impact force during a crash? | They eliminate the rider’s momentum before impact | They reduce the rider’s mass during the stop | *They extend the stopping time Δt, reducing average force F = Δp/Δt for the same momentum change | They make the collision finish instantaneously', 'For a fixed impulse Δp, increasing collision duration Δt lowers peak impact force.', 'NGSS.HS-PS2-3'],
      [3, 'If the net force on a sliding hockey puck becomes zero while it is moving at 8 m/s across frictionless ice, what happens next? | It stops immediately | It slows steadily to 4 m/s | It accelerates to 16 m/s | *It continues moving at a constant 8 m/s in a straight line', 'By Newton’s first law, zero net force means zero acceleration and constant velocity.', 'NGSS.HS-PS2-1']
    ]
  });
  addClassifySet({
    id: 'cls-sci-phys-wave', codePrefix: 'CLS.PHY.WAV', subject: 'science', grade: '9–12', domain: 'HS Physics · Energy, Circuits & Waves',
    title: 'Classify HS Physics: Energy Conservation, Circuits & Waves',
    standard: 'NGSS.HS-PS4-1', skill: 'Computing wave speed, Ohm’s law, and mechanical energy conservation',
    rows: [
      [1, 'A wave has frequency 5 Hz and wavelength 3 m. What is its wave speed v = fλ? | 1.67 m/s | *15 m/s | 8 m/s | 0.6 m/s', 'Multiply frequency by wavelength: 5 Hz × 3 m = 15 m/s.', 'NGSS.HS-PS4-1'],
      [2, 'A 12 V battery drives current through a 4 Ω resistor. Using V = IR, what is the current? | *3 A | 8 A | 16 A | 48 A', 'I = V/R = 12 V ÷ 4 Ω = 3 amperes.', 'NGSS.HS-PS3-1'],
      [2, 'A 2 kg roller-coaster car starts from rest 10 m above the bottom of a frictionless dip (g ≈ 10 m/s²). What is its kinetic energy at the bottom? | 20 J | 100 J | *200 J | 400 J', 'Potential energy mgh = 2 × 10 × 10 = 200 J converts to kinetic energy at the bottom.', 'NGSS.HS-PS3-1'],
      [3, 'A wave travels at constant speed 340 m/s in air. If its frequency doubles, what happens to its wavelength? | It doubles | It quadruples | It stays unchanged | *It is cut in half', 'Because v = fλ is constant in the same medium, doubling f halves λ.', 'NGSS.HS-PS4-1']
    ]
  });
  addClassifySet({
    id: 'cls-sci-earth-plate', codePrefix: 'CLS.EAR.PLT', subject: 'science', grade: '9–12', domain: 'HS Earth Systems · Tectonics & Carbon',
    title: 'Classify HS Earth Systems: Plate Tectonics & Carbon Feedbacks',
    standard: 'NGSS.HS-ESS2-2', skill: 'Analyzing geoscience feedback loops and carbon cycling',
    rows: [
      [1, 'At a mid-ocean divergent boundary, what geological process builds new oceanic crust? | Continental ice accumulation | *Upwelling magma cools and solidifies as plates pull apart | Subduction of granite mountains | Erosion by desert winds', 'Seafloor spreading brings mantle magma upward to form basaltic oceanic crust.', 'NGSS.HS-ESS2-1'],
      [2, 'Arctic sea ice reflects most incoming sunlight, whereas dark ocean water absorbs it. As ice melts and exposes more dark ocean, what feedback loop occurs? | *A positive (amplifying) feedback loop that accelerates regional warming | A negative feedback loop that immediately refreezes the ocean | Zero change in energy absorption | Complete stoppage of Earth’s rotation', 'Lower albedo causes more solar absorption and further ice melt—an amplifying feedback.', 'NGSS.HS-ESS2-2'],
      [2, 'Which human activity transfers carbon directly from long-term geosphere storage into the active atmosphere-ocean cycle? | Planting winter cover crops | *Combusting fossil fuels (coal, oil, and natural gas) | Filtering rainwater through gravel | Evaporating ocean water into clouds', 'Burning fossil fuels rapidly releases ancient geologic carbon as atmospheric CO₂.', 'NGSS.HS-ESS2-6'],
      [3, 'Why are seafloor rocks farthest from a mid-ocean ridge systematically older than rocks right beside the ridge axis? | Older rocks float toward continents by wind | Ridge magma destroys only old fossils | Earthquakes erase radiometric dates near ridges | *New crust forms continuously at the ridge and moves outward symmetrically over millions of years', 'Age symmetry away from ridges is primary evidence for seafloor spreading.', 'NGSS.HS-ESS1-5']
    ]
  });
  addClassifySet({
    id: 'cls-sci-earth-clim', codePrefix: 'CLS.EAR.CLM', subject: 'science', grade: '9–12', domain: 'HS Earth Systems · Climate & Oceans',
    title: 'Classify HS Earth Systems: Climate Data & Ocean Acidification',
    standard: 'NGSS.HS-ESS3-5', skill: 'Interpreting climate records, ocean chemistry, and mitigation trade-offs',
    rows: [
      [1, 'When excess atmospheric CO₂ dissolves in seawater, it forms carbonic acid. How does this change ocean pH? | Ocean pH rises sharply above 10 | *Ocean pH decreases (becomes more acidic), reducing carbonate ions for shell-building organisms | Seawater turns completely fresh | Ocean salinity drops to zero', 'Dissolved CO₂ increases H⁺ concentration, lowering pH and hindering calcification in shellfish and corals.', 'NGSS.HS-ESS3-5'],
      [2, 'Why do climate scientists evaluate 30-year temperature averages rather than a single cold week in January when assessing climate trends? | *Short-term weather fluctuates widely, whereas multi-decade averages reveal underlying climate trends | Thermometers do not work in January | Weather and climate are identical terms | Single-week measurements always overestimate warming', 'Climate describes long-term statistical patterns distinct from short-term weather variability.', 'NGSS.HS-ESS3-5'],
      [2, 'A coastal city compares two flood-adaptation plans: raising a seawall alone versus restoring salt marshes plus elevating key roads. Which evaluation reflects systems thinking? | Choosing solely by the lowest first-year construction bid | Ignoring storm-surge projections for 2050 | *Weighing lifecycle cost, ecosystem co-benefits, maintenance, and projected sea-level scenarios together | Assuming historic 1970 high tides will never change', 'Evaluating engineering solutions requires multi-criteria analysis across timescales and environmental impacts.', 'NGSS.HS-ESS3-4'],
      [3, 'Ice cores from Antarctica trap tiny air bubbles showing CO₂ concentration and deuterium isotopes (a temperature proxy) over 800,000 years. What makes these cores especially valuable? | They record daily rainfall totals for every city | They directly measure future emissions | They replace all modern satellite thermometers | *They provide a direct physical archive linking past atmospheric greenhouse gases and global temperatures', 'Trapped ancient air bubbles give empirical paleoclimate benchmarks for evaluating modern rates of change.', 'NGSS.HS-ESS3-5']
    ]
  });

  var imK8Checkpoints = imCheckpoints.concat(im68Checkpoints);
  var imK8Items = imItems.concat(im68Items);
  var allSets = imK8Checkpoints.concat(classifySets);
  var allItems = items.concat(imItems, im68Items, classifyItems);
  var setById = Object.create(null);
  allSets.forEach(function (s) { setById[s.id] = s; });
  var metaByPrompt = Object.create(null);
  var metaByKey = Object.create(null);
  allItems.forEach(function (row) {
    var cleanPrompt = String(row.line || '').replace(/^(?:\[(?:STD|DOK):[^\]]*\]\s*)+/i, '').split('|')[0].trim();
    if (!cleanPrompt) return;
    if (row.visual || row.passage || row.stems || row.rationale) {
      metaByPrompt[cleanPrompt] = row;
      if (row.standard) metaByKey[row.standard + '|' + cleanPrompt] = row;
    }
  });

  function getSetById(id) {
    return (id && setById[id]) ? setById[id] : null;
  }
  function findMetaForItem(item) {
    if (!item || !item.prompt) return null;
    if (item.standard && metaByKey[item.standard + '|' + item.prompt]) return metaByKey[item.standard + '|' + item.prompt];
    return metaByPrompt[item.prompt] || null;
  }

  var DOK_CUES = {
    1: { cue: 'dok-1', label: 'DOK 1 · Recall' },
    2: { cue: 'dok-2', label: 'DOK 2 · Apply' },
    3: { cue: 'dok-3', label: 'DOK 3 · Strategic' }
  };

  function getCvdCueForItem(item) {
    var d = item && Number(item.dok);
    var info = Object.prototype.hasOwnProperty.call(DOK_CUES, d) ? DOK_CUES[d] : { cue: 'dok-general', label: 'Practice item' };
    var subj = item && item.subject ? String(item.subject).toLowerCase() : 'general';
    var itemType = item && typeof item.line === 'string' && item.line.indexOf('|') >= 0 ? 'mc' : 'short';
    return {
      cue: info.cue,
      label: info.label,
      subjectCue: 'subject-' + subj,
      itemType: itemType
    };
  }

  function prefersReducedMotion(win) {
    var w = win || (typeof window !== 'undefined' ? window : null);
    try {
      return !!(w && typeof w.matchMedia === 'function' && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, win, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion(win) ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  function wireRovingBar(doc, container, selector) {
    if (!container || !container.dataset || container.dataset.qbRovingWired === '1') return;
    container.dataset.qbRovingWired = '1';
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var list = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) {
        return !n.hidden && !n.disabled;
      });
      if (list.length < 2) return;
      var idx = list.indexOf(doc.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      var next = idx;
      if (k === 'ArrowRight') next = (idx + 1) % list.length;
      else if (k === 'ArrowLeft') next = (idx - 1 + list.length) % list.length;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = list.length - 1;
      if (list[next] && typeof list[next].focus === 'function') list[next].focus();
    });
  }

  function mountBankA11y(doc, win) {
    if (!doc || !doc.body || typeof doc.getElementById !== 'function') return null;
    if (!doc.getElementById('qe-bank') && !doc.getElementById('qe-form-title')) return null;
    if (doc.documentElement && doc.documentElement.getAttribute('data-qb-a11y-mounted') === '1') {
      return {
        toggleCvd: function () {
          var existing = doc.getElementById('qb-cvd-toggle');
          if (existing) existing.click();
        }
      };
    }
    if (doc.documentElement) doc.documentElement.setAttribute('data-qb-a11y-mounted', '1');
    var w = win || (typeof window !== 'undefined' ? window : null);

    function ensureSrStatus() {
      var node = doc.getElementById('qb-sr-status');
      if (!node) {
        node = doc.createElement('div');
        node.id = 'qb-sr-status';
        node.className = 'sr-only';
        var host = doc.getElementById('main') || doc.body;
        host.appendChild(node);
      }
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      return node;
    }

    function announce(msg) {
      var sr = ensureSrStatus();
      if (sr) sr.textContent = String(msg == null ? '' : msg);
    }

    ensureSrStatus();

    var cvdOn = isHostCvdActive(doc);
    function syncVisualSvgs(on) {
      var svgs = doc.querySelectorAll('.q-visual-svg');
      Array.prototype.forEach.call(svgs, function (svg) {
        if (on) svg.setAttribute('data-cvd-palette', 'okabe-ito');
        else svg.removeAttribute('data-cvd-palette');
      });
    }

    function decorateBankItems() {
      var tabs = doc.querySelectorAll('.qe-step-tab');
      Array.prototype.forEach.call(tabs, function (tab, i) {
        if (!tab.getAttribute('data-cvd-cue')) {
          tab.setAttribute('data-cvd-cue', 'step-' + (tab.getAttribute('data-qe-step') || (i + 1)));
        }
      });
      var list = doc.getElementById('qe-bank-results');
      if (!list) return;
      Array.prototype.forEach.call(list.querySelectorAll('.qe-bank-item'), function (li) {
        var dokEl = li.querySelector('.qe-bank-dok');
        var dokMatch = dokEl ? /DOK\s*(\d)/i.exec(dokEl.textContent || '') : null;
        var dokNum = dokMatch ? Number(dokMatch[1]) : 0;
        var cue = Object.prototype.hasOwnProperty.call(DOK_CUES, dokNum) ? DOK_CUES[dokNum].cue : 'dok-general';
        li.setAttribute('data-cvd-cue', cue);
        if (dokEl) dokEl.setAttribute('data-cvd-cue', cue);
        var metaEl = li.querySelector('.qe-bank-meta');
        var metaTxt = metaEl ? String(metaEl.textContent || '') : '';
        var subjCue = /CCSS\.MATH/i.test(metaTxt) ? 'subject-math' : (/CCSS\.ELA/i.test(metaTxt) ? 'subject-ela' : (/NGSS\./i.test(metaTxt) ? 'subject-science' : 'subject-general'));
        li.setAttribute('data-qb-subject', subjCue);
      });
      syncVisualSvgs(cvdOn);
    }

    function applyCvdPalette(on) {
      cvdOn = !!on;
      if (doc.documentElement) {
        if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = doc.getElementById('qb-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
        btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
      }
      syncVisualSvgs(cvdOn);
    }

    function toggleCvdPalette() {
      applyCvdPalette(!cvdOn);
      announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }

    var cvdBtn = doc.getElementById('qb-cvd-toggle');
    if (!cvdBtn) {
      cvdBtn = doc.createElement('button');
      cvdBtn.type = 'button';
      cvdBtn.id = 'qb-cvd-toggle';
      cvdBtn.className = 'btn btn-small no-print';
      cvdBtn.setAttribute('data-cvd-toggle', '1');
      cvdBtn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      cvdBtn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
      cvdBtn.addEventListener('click', toggleCvdPalette);
      var headerRow = doc.querySelector('.qe-header-row');
      var bankTools = doc.querySelector('.qe-bank-tools');
      var hostEl = headerRow || bankTools || doc.getElementById('main') || doc.body;
      hostEl.appendChild(cvdBtn);
    }

    decorateBankItems();
    var resultsEl = doc.getElementById('qe-bank-results');
    if (resultsEl && w && typeof w.MutationObserver === 'function') {
      try {
        var obs = new w.MutationObserver(function () { decorateBankItems(); });
        obs.observe(resultsEl, { childList: true });
      } catch (_) {}
    }

    ['qe-bank-collection', 'qe-bank-subject', 'qe-bank-grade', 'qe-bank-dok', 'qe-bank-standard', 'qe-set-select'].forEach(function (id) {
      var el = doc.getElementById(id);
      if (!el) return;
      el.addEventListener('change', function () {
        decorateBankItems();
        var lbl = doc.querySelector('label[for="' + id + '"]');
        var chosen = el.selectedOptions && el.selectedOptions[0] ? el.selectedOptions[0].textContent : el.value;
        announce((lbl ? lbl.textContent : 'Filter') + ' changed to ' + chosen + '.');
      });
    });

    [
      ['qe-bank-reset', 'Item bank filters reset.'],
      ['qe-bank-add-page', 'Added shown item bank questions to quiz.'],
      ['qe-set-add', 'Added selected unit checkpoint or passage set.'],
      ['qe-download-offline', 'Prepared offline student quiz download.'],
      ['qe-download-bubble', 'Prepared printable bubble sheet and answer key.'],
      ['qe-download-paper', 'Prepared printable paper quiz and teacher key.'],
      ['qe-save-json', 'Saved quiz draft JSON.']
    ].forEach(function (pair) {
      var b = doc.getElementById(pair[0]);
      if (b) b.addEventListener('click', function () { announce(pair[1]); });
    });

    Array.prototype.forEach.call(doc.querySelectorAll('.qe-step-tab'), function (tab) {
      tab.addEventListener('click', function () {
        announce('Switched to ' + String(tab.textContent || 'quiz step').trim() + '.');
      });
    });

    var bankFiltersJump = doc.getElementById('qe-bank-filters');
    if (bankFiltersJump) {
      bankFiltersJump.addEventListener('click', function () {
        var filt = doc.getElementById('qe-bank-subject') || doc.getElementById('qe-bank-collection');
        if (filt) scrollIntoViewRespectingMotion(filt, w, { block: 'nearest' });
      });
    }

    var headerRowBar = doc.querySelector('.qe-header-row');
    if (headerRowBar) wireRovingBar(doc, headerRowBar, 'button');
    Array.prototype.forEach.call(doc.querySelectorAll('.qe-bank-tools'), function (bar) {
      wireRovingBar(doc, bar, 'button');
    });

    doc.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var k = String(ev.key || '');
      if (k === 'Escape') {
        var assignModal = doc.getElementById('qe-assign-modal');
        if (assignModal && !assignModal.hidden) return;
        var reteach = doc.getElementById('qe-reteach-banner');
        if (reteach && !reteach.hidden) {
          var dismiss = doc.getElementById('qe-reteach-dismiss');
          ev.preventDefault();
          if (dismiss) dismiss.click();
          else reteach.hidden = true;
          announce('Dismissed reteach mode notice.');
          return;
        }
        var openDetails = doc.querySelector('#qe-bank[open], .qe-more-exports[open]');
        if (openDetails) {
          ev.preventDefault();
          openDetails.open = false;
          var sum = openDetails.querySelector('summary');
          if (sum && typeof sum.focus === 'function') { try { sum.focus(); } catch (_) {} }
          announce('Closed item bank panel.');
          return;
        }
        return;
      }
      if (isEditableTarget(ev.target)) return;
      if (k.toLowerCase() === 'c') {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });

    return {
      toggleCvd: toggleCvdPalette,
      applyCvd: applyCvdPalette,
      decorateBankItems: decorateBankItems,
      announce: announce,
      prefersReducedMotion: function () { return prefersReducedMotion(w); },
      scrollIntoViewRespectingMotion: function (node, opts) { return scrollIntoViewRespectingMotion(node, w, opts); }
    };
  }

  // Attach extended collections & pure helpers as non-index properties on `items`
  // so `items.length === 290` (zero regressions for existing Core Bank consumers)
  // while exposing all 660 items, 80 full sets (K–8 IM + 6–12 Classify), SVG visual renderer, and 6 PPS stems.
  items.coreItems = items.slice();
  items.imCheckpoints = imCheckpoints;
  items.imItems = imItems;
  items.im68Checkpoints = im68Checkpoints;
  items.im68Items = im68Items;
  items.imK8Checkpoints = imK8Checkpoints;
  items.imK8Items = imK8Items;
  items.classifySets = classifySets;
  items.classifyItems = classifyItems;
  items.sets = allSets;
  items.allItems = allItems;
  items.totalCount = allItems.length;
  items.IM_STEM_LANGUAGES = IM_STEM_LANGUAGES;
  items.IM_LANG_META = IM_LANG_META;
  items.IM_STEM_PACKS = IM_STEM_PACKS;
  items.VISUAL_MODEL_TYPES = VISUAL_MODEL_TYPES;
  items.OKABE_ITO_PALETTE = OKABE_ITO_PALETTE;
  items.svgVisualData = svgVisualData;
  items.renderVisualSvg = renderVisualSvg;
  items.buildVisualSvgNode = buildVisualSvgNode;
  items.getSetById = getSetById;
  items.findMetaForItem = findMetaForItem;
  items.getCvdCueForItem = getCvdCueForItem;
  items.prefersReducedMotion = prefersReducedMotion;
  items.scrollIntoViewRespectingMotion = scrollIntoViewRespectingMotion;
  items.mountBankA11y = mountBankA11y;

  if (typeof module === 'object' && module.exports) module.exports = items;
  else {
    root.AlloPacketQuizBank = items;
    if (typeof document !== 'undefined') mountBankA11y(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
