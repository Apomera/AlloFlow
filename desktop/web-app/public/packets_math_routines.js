// Short, worked lessons for Packets. The illustrations use only the built-in examples.
(function (root) {
  'use strict';

  var routines = [];
  var drawings = Object.create(null);
  var categories = [
    'Number sense', 'Addition and subtraction', 'Division',
    'Fraction operations', 'Decimals and percentages', 'Multi-step word problems',
    'Algebra & data (6–12)'
  ];

  // Contextual Live CRA Teach Studio lookup for every Visual Math Lesson (K–12).
  var STUDIO_BY_ROUTINE = {
    'five-frame': { href: 'packets-math-teach.html', label: 'Open Math Facts Studio' },
    'ten-frame': { href: 'packets-math-teach.html', label: 'Open Math Facts Studio' },
    'count-on': { href: 'packets-number-line-teach.html', label: 'Open Number Line Studio' },
    'doubles': { href: 'packets-math-teach.html', label: 'Open Math Facts Studio' },
    'near-doubles': { href: 'packets-math-teach.html', label: 'Open Math Facts Studio' },
    'make-ten': { href: 'packets-number-line-teach.html', label: 'Open Number Line Studio' },
    'bridge-ten': { href: 'packets-number-line-teach.html', label: 'Open Number Line Studio' },
    'equal-sharing': { href: 'packets-area-model-teach.html', label: 'Open Area Model Studio' },
    'equal-groups': { href: 'packets-area-model-teach.html', label: 'Open Area Model Studio' },
    'full-groups': { href: 'packets-area-model-teach.html', label: 'Open Area Model Studio' },
    'enough-space': { href: 'packets-area-model-teach.html', label: 'Open Area Model Studio' },
    'equivalent-fractions': { href: 'packets-fraction-teach.html', label: 'Open Fraction Comparison Studio' },
    'like-denominators': { href: 'packets-fraction-teach.html', label: 'Open Fraction Comparison Studio' },
    'unlike-denominators': { href: 'packets-fraction-teach.html', label: 'Open Fraction Comparison Studio' },
    'decimal-to-percent': { href: 'packets-ratio-teach.html', label: 'Open Ratios & DNL Studio' },
    'percent-to-decimal': { href: 'packets-ratio-teach.html', label: 'Open Ratios & DNL Studio' },
    'fraction-to-percent': { href: 'packets-ratio-teach.html', label: 'Open Ratios & DNL Studio' },
    'combine-and-share': { href: 'packets-word-problem-teach.html', label: 'Open Word-Problem Studio' },
    'groups-then-change': { href: 'packets-word-problem-teach.html', label: 'Open Word-Problem Studio' },
    'missing-start': { href: 'packets-word-problem-teach.html', label: 'Open Word-Problem Studio' },
    'linear-systems-intersect': { href: 'packets-coord-teach.html', label: 'Open Coordinate Plane Studio' },
    'quadratic-area-factor': { href: 'packets-area-model-teach.html', label: 'Open Area Model Studio' },
    'data-center-outlier': { href: 'packets-data-teach.html', label: 'Open Data & Statistics Studio' }
  };
  function studioForRoutine(id) {
    return STUDIO_BY_ROUTINE[id] || { href: 'packets-math-studio.html', label: 'Open Live CRA Teach Studio' };
  }

  // Keep the cold review separate from the demonstration. The third problem
  // changes the context. The same builders check the math and draw every form.
  var reviews = {
    'five-frame': [
      ['10011', 1, 2, 'How many dots are in the frame?'],
      ['11101', 2, 2, 'How many dots can you spot?'],
      ['01100', 1, 1, 'Each dot marks a book you read. How many books did you read?', 'books']
    ],
    'ten-frame': [
      ['1111101011', 5, 3, 'How many dots do you see?'],
      ['1111110001', 5, 2, 'How many dots are in the two rows?'],
      ['1111101111', 5, 4, 'Each dot stands for a tomato on the vine. How many tomatoes are there?', 'tomatoes']
    ],
    'count-on': [[8, 3], [2, 5], [4, 9, 'You have 4 green cards and 9 yellow cards. How many cards do you have?', 'cards']],
    'doubles': [[4, 4], [7, 7], [9, 9, 'Two vans each carry 9 people. How many people ride in all?', 'people']],
    'near-doubles': [[3, 4], [5, 4], [9, 10, 'A garden has 9 tulips and 10 daisies. How many flowers are there?', 'flowers']],
    'make-ten': [[7, 6], [8, 7], [9, 5, false, 'You put 9 apples in a basket, then 5 more. How many apples are there?', 'apples']],
    'bridge-ten': [[12, 5, true], [16, 7, true], [13, 9, true, 'You had 13 tickets and used 9. How many tickets are left?', 'tickets']],
    'equal-sharing': [[18, 3, 'share'], [8, 4, 'share'],
      [15, 3, 'share', 'Share 15 seed packets equally among 3 gardeners. How many does each get?', 'packets per gardener']],
    'equal-groups': [[15, 3, 'group'], [10, 5, 'group'],
      [18, 3, 'group', 'A shop puts 3 balls in each tube. How many tubes can it fill with 18 balls?', 'tubes', 'balls']],
    'full-groups': [[13, 4, 'full'], [20, 5, 'full'],
      [17, 6, 'full', 'A set needs 6 markers. How many complete sets can you pack from 17 markers?', 'sets', 'markers']],
    'enough-space': [[13, 3, 'fit'], [18, 6, 'fit'],
      [23, 6, 'fit', 'A tray holds up to 6 cups. How many trays do you need for all 23 cups?', 'trays', 'cups']],
    'equivalent-fractions': [[2, 3, 3], [1, 4, 3],
      [3, 5, 2, 'A pool is 3/5 full. Write the same amount in tenths.']],
    'like-denominators': [[2, 7, 3, 7, '+'], [5, 6, 2, 6, '−'],
      [3, 8, 2, 8, '+', 'You hike 3/8 mile, then 2/8 mile. How far do you hike in miles?', 'mile']],
    'unlike-denominators': [[1, 2, 1, 3, '+'], [3, 5, 1, 2, '−'],
      [1, 6, 1, 4, '+', 'A recipe uses 1/6 cup of milk and 1/4 cup of water. How many cups of liquid are used?', 'cup']],
    'decimal-to-percent': [[42, 'decimal'], [5, 'decimal'], [80, 'decimal', 'A game is 0.8 complete. What percentage is complete?']],
    'percent-to-decimal': [[65, 'percent'], [7, 'percent'], [40, 'percent', 'A pond is 40% covered in ice. Write the covered part as a decimal.']],
    'fraction-to-percent': [[[1, 4], 'fraction'], [[3, 5], 'fraction'],
      [[7, 10], 'fraction', 'You have read 7/10 of a book. What percentage have you read?']],
    'combine-and-share': [
      ['share', 16, 12, 4, 'We share 16 red and 12 blue tiles equally among 4 players. A game lasts 5 minutes. How many tiles per player?',
        ['16 red tiles', '12 blue tiles', '4 players', '5 minutes'], 'tiles per player'],
      ['share', 17, 13, 3, 'A student has 17 big and 13 small shells. Each has 2 stripes. Share the shells equally among 3 jars. How many in each jar?',
        ['17 big shells', '13 small shells', '2 stripes', '3 jars'], 'shells per jar', 2],
      ['share', 12, 8, 5, 'A coach has 2 whistles. She shares 12 orange cones and 8 yellow cones equally among 5 teams. How many cones per team?',
        ['2 whistles', '12 orange cones', '8 yellow cones', '5 teams'], 'cones per team', 0]
    ],
    'groups-then-change': [
      ['take', 4, 7, 5, 'A shop opens at 8. It has 4 boxes of 7 hats and sells 5 hats. How many hats are left?',
        ['opens at 8', '4 boxes', '7 per box', '5 sold'], 'hats', 0],
      ['take', 3, 8, 6, 'There are 3 trays of 8 cakes. A sign costs 2 dollars. You sell 6 cakes. How many cakes remain?',
        ['3 trays', '8 per tray', '2 dollars', '6 sold'], 'cakes', 2],
      ['take', 5, 6, 11, 'A garden has 5 rows with 6 pots per row. Each pot costs 3 dollars. We fill 11 pots. How many pots are still empty?',
        ['5 rows', '6 per row', '3 dollars', '11 filled'], 'empty pots', 2]
    ],
    'missing-start': [
      [[5, -3], 16, 'We got 5 new books and lent out 3. Now we have 16. How many books did we have to start?', 'books'],
      [[-6, 4], 15, 'After giving away 6 marbles and winning 4 more, I have 15. How many marbles did I have at first?', 'marbles'],
      [[12, -8], 31, 'A museum let in 12 visitors, then 8 left. Now 31 are inside. How many visitors were there before the changes?', 'visitors']
    ],
    'linear-systems-intersect': [
      [2, 1, 1, 5],
      [3, -1, 1, 5],
      [2, 2, 1, 6, 'Plan A charges $2 per ride plus $2 entry. Plan B charges $1 per ride plus $6 entry. At how many rides do both plans cost the same?', 'rides']
    ],
    'quadratic-area-factor': [
      [2, 5, 'const'],
      [3, 4, 'mid'],
      [4, 6, 'const', 'A rectangular garden has side lengths (x + 4) and (x + 6) meters. What is the constant corner area when expanded?', 'sq meters']
    ],
    'data-center-outlier': [
      [[9, 3, 11, 5, 7], 'median'],
      [[14, 4, 10, 6, 8], 'median'],
      [[12, 6, 4, 10, 8], 'median', 'Five daily step scores are 12, 6, 4, 10, 8 (in thousands). What is the median score?', 'thousand steps']
    ]
  };

  // The end-of-lesson practice travels with the teaching file. Keep the
  // separate review out of that file so all three tasks are new another day.
  var extraPractice = {
    'five-frame': [
      ['01111', 1, 3, 'How many spaces have a dot?'],
      ['10001', 1, 1, 'How many dots are on this card?'],
      ['11001', 2, 1, 'Each dot stands for a bird in a tree. How many birds are there?', 'birds']
    ],
    'ten-frame': [
      ['1111110000', 5, 1, 'How many dots are there altogether?'],
      ['1111111101', 5, 4, 'How many spaces have a dot?'],
      ['1111101001', 5, 2, 'Each dot marks an egg in a carton. How many eggs are in the carton?', 'eggs']
    ],
    'count-on': [[7, 2], [3, 10], [8, 4, 'I had 8 buttons and found 4 more. How many buttons do I have now?', 'buttons']],
    'doubles': [[2, 2], [10, 10], [11, 11, 'Two soccer teams each have 11 players. How many players are there in all?', 'players']],
    'near-doubles': [[3, 2], [10, 11], [12, 11, 'There are 12 blue flags and 11 red flags. How many flags are there in all?', 'flags']],
    'make-ten': [[9, 4], [7, 9], [8, 4, false, 'You have 8 stickers. A friend gives you 4 more. How many stickers do you have now?', 'stickers']],
    'bridge-ten': [[11, 4, true], [14, 9, true], [15, 7, true, 'You have 15 grapes and eat 7. How many grapes are left?', 'grapes']],
    'equal-sharing': [[10, 2, 'share'], [12, 4, 'share'],
      [24, 6, 'share', 'Share 24 cards equally among 6 players. How many cards does each get?', 'cards per player']],
    'equal-groups': [[8, 2, 'group'], [24, 4, 'group'],
      [15, 5, 'group', 'You put 5 flowers in each vase. How many vases can you fill with 15 flowers?', 'vases', 'flowers']],
    'full-groups': [[21, 4, 'full'], [18, 3, 'full'],
      [11, 4, 'full', 'Each toy car needs 4 wheels. How many complete cars can you build with 11 wheels?', 'cars', 'wheels']],
    'enough-space': [[16, 5, 'fit'], [12, 4, 'fit'],
      [26, 5, 'fit', 'A case holds up to 5 balls. What is the smallest number of cases that can hold 26 balls?', 'cases', 'balls']],
    'equivalent-fractions': [[1, 2, 3], [2, 3, 4],
      [1, 5, 2, 'A path is 1/5 paved. Write the paved part in tenths.']],
    'like-denominators': [[7, 9, 2, 9, '−'], [2, 6, 3, 6, '+'],
      [7, 8, 3, 8, '−', 'A board is 7/8 meter long. You cut off 3/8 meter. What length is left in meters?', 'meter']],
    'unlike-denominators': [[1, 3, 1, 6, '+'], [5, 6, 1, 4, '−'],
      [1, 2, 1, 5, '+', 'You walk 1/2 mile before lunch and 1/5 mile after lunch. How far do you walk in miles?', 'mile']],
    'decimal-to-percent': [[30, 'decimal'], [9, 'decimal'], [56, 'decimal', 'A download is 0.56 complete. What percentage is complete?']],
    'percent-to-decimal': [[50, 'percent'], [6, 'percent'], [83, 'percent', 'A battery has 83% of its charge. Write this part as a decimal.']],
    'fraction-to-percent': [[[4, 5], 'fraction'], [[3, 10], 'fraction'],
      [[9, 20], 'fraction', 'You have finished 9/20 of a puzzle. What percentage have you finished?']],
    'combine-and-share': [
      ['share', 15, 9, 3, 'Share 15 red and 9 green apples equally among 3 bags. Each bag has 2 handles. How many apples go in each bag?',
        ['15 red apples', '9 green apples', '3 bags', '2 handles'], 'apples per bag'],
      ['share', 14, 16, 5, 'A class has 4 windows. We share 14 thin and 16 thick brushes equally among 5 tables. How many brushes per table?',
        ['4 windows', '14 thin brushes', '16 thick brushes', '5 tables'], 'brushes per table', 0],
      ['share', 19, 17, 4, 'A club has 19 blue and 17 gold pins. A badge costs 2 dollars. Share all the pins equally among 4 teams. How many pins per team?',
        ['19 blue pins', '17 gold pins', '2 dollars', '4 teams'], 'pins per team', 2]
    ],
    'groups-then-change': [
      ['take', 5, 7, 9, 'A store opens at 8. It has 5 packs of 7 pens. It sells 9 pens. How many pens are left?',
        ['opens at 8', '5 packs', '7 per pack', '9 sold'], 'pens', 0],
      ['take', 4, 8, 11, 'A cook bakes 4 trays of 8 buns. The buns cool for 5 minutes. The cook sells 11 buns. How many buns remain?',
        ['4 trays', '8 per tray', '5 minutes', '11 sold'], 'buns', 2],
      ['take', 6, 4, 7, 'A garden has 6 rows of 4 pots. We plant seeds in 7 pots. Each seed needs 3 drops of water. How many pots are still empty?',
        ['6 rows', '4 per row', '7 planted', '3 drops'], 'empty pots']
    ],
    'missing-start': [
      [[6, -4], 17, 'Some birds were at a pond. Then 6 arrived and 4 flew away. Now there are 17 birds. How many were there at first?', 'birds'],
      [[-5, 8], 21, 'We used 5 pencils and found 8 more. We now have 21. How many pencils did we have to start?', 'pencils'],
      [[-9, 3], 23, 'A train stopped. At the stop 9 riders got off and 3 got on. Now it has 23 riders. How many were on it before the stop?', 'riders']
    ],
    'linear-systems-intersect': [
      [2, 0, 1, 3],
      [4, 1, 2, 5],
      [4, 0, 2, 6, 'Runner A walks 4 m/s from 0 m. Runner B walks 2 m/s from 6 m. After how many seconds do they meet?', 'seconds']
    ],
    'quadratic-area-factor': [
      [1, 6, 'mid'],
      [2, 7, 'const'],
      [3, 8, 'mid', 'A patio has dimensions (x + 3) by (x + 8). What is the middle x-coefficient in x² + bx + c?', '']
    ],
    'data-center-outlier': [
      [[10, 2, 8, 6, 4], 'median'],
      [[6, 8, 10, 12], 'mean'],
      [[15, 5, 11, 9, 7], 'median', 'Five quiz scores are 15, 5, 11, 9, 7. What is the median quiz score?', 'points']
    ]
  };

  // A single, optional prerequisite before the model. Nothing here enters
  // the check queue or the learner's results.
  var warmups = {
    'five-frame': ['A row has a dot, a blank space and another dot. How many dots are there?', 2, 'Count the first dot, skip the blank and count the next dot. That makes two.'],
    'ten-frame': ['A row has 4 dots. Add one more dot. How many are there now?', 5, 'Count on from four. The next number is five. That fills a row of five spaces.'],
    'count-on': ['You are standing on 4. Where does one jump to the right land?', 5, 'Point to 4. Move one space before saying 5. The starting point is not a jump.'],
    'doubles': ['One row has 4 dots. How many dots go in a matching row?', 4, 'Draw a dot below each of the four dots. Each top dot now has a partner.'],
    'near-doubles': ['What is 4 + 4?', 8, 'Match two rows of four. Count the pairs by twos to get 2, 4, 6, 8.'],
    'make-ten': ['A ten-frame has 6 dots. How many spaces are empty?', 4, 'Fill the last four spaces as you count 7, 8, 9, 10. Six and four make ten.'],
    'bridge-ten': ['How many steps take you from 12 back to 10?', 2, 'Start at 12. Step to 11, then 10. You used two steps.'],
    'equal-sharing': ['Share 6 counters equally between two plates. How many go on each plate?', 3, 'Give one to each plate in turn. Both plates end with three counters.'],
    'equal-groups': ['How many pairs can you make from 6 socks?', 3, 'Circle two socks at a time. Count the circles to find three pairs.'],
    'full-groups': ['Two full boxes hold 3 balls each. How many balls are in the two boxes?', 6, 'Draw two boxes. Put three dots in each. There are six dots in the full boxes.'],
    'enough-space': ['A tray has 4 spaces. Fill it from a pile of 5 cups. How many cups still need a space?', 1, 'Place four cups on the tray. One cup is still outside.'],
    'equivalent-fractions': ['Cut each of 2 equal pieces in half. How many pieces are there now?', 4, 'Draw a line through each half. There are four smaller pieces in the same whole.'],
    'like-denominators': ['A strip is split into 6 equal pieces. What is the bottom number in the fraction for one piece?', 6, 'Count all the equal pieces in one whole. Each piece is one sixth.'],
    'unlike-denominators': ['How many sixths make one half?', 3, 'Split six equal parts into two equal groups. One half covers three of the six parts.'],
    'decimal-to-percent': ['A grid has 10 rows of 10 squares. How many squares are in the whole grid?', 100, 'Count ten squares in each row. Ten rows of ten make one hundred.'],
    'percent-to-decimal': ['In 0.24, which digit is in the hundredths place?', 4, 'The first digit after the point is tenths. The next digit, 4, is hundredths.'],
    'fraction-to-percent': ['How many groups of 25 make 100?', 4, 'Count equal jumps of 25. You land on 25, 50, 75 and 100 in four jumps.'],
    'combine-and-share': ['There are 8 red and 7 blue tiles. How many tiles are there before sharing?', 15, 'Join the two parts. Eight plus seven gives a total of fifteen to share.'],
    'groups-then-change': ['You have 3 bags of 5 apples. How many apples are there before anyone eats one?', 15, 'Count five for each bag. Five, ten, fifteen is the starting total.'],
    'missing-start': ['I gained 4 points and ended with 10. How many points did I start with?', 6, 'Undo the gain. Ten minus four is six. Check forward by adding four back.'],
    'linear-systems-intersect': ['If y = 2x + 1, what is y when x = 3?', 7, 'Substitute x = 3 into 2x + 1: 2(3) + 1 = 7.'],
    'quadratic-area-factor': ['What is 3 × 5 and what is 3 + 5?', 8, 'The sum is 3 + 5 = 8 and the product is 3 × 5 = 15. Factoring links both!'],
    'data-center-outlier': ['Put 9, 3, 7 in order from least to greatest. Which number is in the middle?', 7, 'Sorted order is 3, 7, 9. The middle value is 7.']
  };

  // Ask for a reason after the shared example. The learner may point or draw.
  // These are examples of reasoning to listen for, not words to memorize.
  var explanations = {
    'five-frame': ['What two groups of dots do you see?', 'I can point to the dots on each side of the divider and put the two groups together. Empty spaces add nothing.'],
    'ten-frame': ['How can the top row help you find the total quickly?', 'The full row gives me five. I only need to count on for the dots below it.'],
    'count-on': ['Why is the starting number different from the first number you say as you jump?', 'I already have the starting amount. I say the next number when I land after the first jump.'],
    'doubles': ['How can you tell this is a double?', 'Each dot in one row has a partner in the other row. Both rows have the same number of dots.'],
    'near-doubles': ['How does a double help when the rows do not match?', 'I pair up the rows and use the double. Then I add the one dot without a partner.'],
    'make-ten': ['How do you know how much to add after you reach ten?', 'I split the second number into two parts. I used one part to reach ten, so I add just the other part.'],
    'bridge-ten': ['How do you know how much to subtract after you reach ten?', 'I used part of the amount to get down to ten. I subtract only what is left of that amount.'],
    'equal-sharing': ['What does the answer tell you about one group?', 'I know how many groups to make. My answer counts what goes in one group when all shares are equal.'],
    'equal-groups': ['Which number tells you when to stop filling a group?', 'I know how many go in each group. When a group has that many, I start the next one. I count the groups.'],
    'full-groups': ['Why might some items be left out of your count?', 'Only a group with all the required items counts. A few leftovers cannot make another complete group.'],
    'enough-space': ['When do you need another group?', 'If anything still needs space after the full groups, I need one more group. If everything fits, I stop.'],
    'equivalent-fractions': ['How can the number of shaded pieces change while the amount stays the same?', 'I split every piece the same way. There are more, smaller pieces, but the shaded length stays the same.'],
    'like-denominators': ['Why does the bottom number stay the same?', 'The pieces are already the same size. Adding or taking away pieces changes the count and keeps their size.'],
    'unlike-denominators': ['Why do the pieces have to match before we combine their counts?', 'The strips show equal wholes. I rename the fractions so that each piece I count is the same size.'],
    'decimal-to-percent': ['What does your percent count on the grid?', 'One whole has a hundred squares. My percent tells how many of those squares are shaded.'],
    'percent-to-decimal': ['How are a full row and one small square different in a decimal?', 'A full row is one tenth of the grid. One square is one hundredth. Those go in different decimal places.'],
    'fraction-to-percent': ['Why is a hundred grid useful for changing a fraction to a percent?', 'I can divide the grid into equal groups and shade the fraction. The shaded count out of a hundred is the percent.'],
    'combine-and-share': ['Why combine the two amounts before sharing?', 'Every share comes from the whole collection. Adding both parts gives the total to divide equally.'],
    'groups-then-change': ['What does the first calculation tell you in the story?', 'Each group starts with the same number. Multiplying gives the total before anything is taken away.'],
    'missing-start': ['How can you check a starting amount you found by working backward?', 'I start with my answer and make both changes in the order in the story. I should reach the given ending amount.'],
    'linear-systems-intersect': ['Why does the intersection point satisfy both equations?', 'At the crossing point both lines share the exact same x and y coordinates, so plugging x into either equation gives the same y.'],
    'quadratic-area-factor': ['Why do the two diagonal x-boxes add to make the middle term bx?', 'Both boxes contain x-terms (ax and bx), so combining like terms gives (a + b)x while the corner gives a × b.'],
    'data-center-outlier': ['Why must you sort data before finding the median, and why does median resist outliers?', 'Sorting orders values from least to greatest so the middle position is true. An extreme high outlier pulls the mean up, while the middle rank barely moves.']
  };

  // A separate example for discussing someone else's reasoning. The first
  // unsound step matters, even when the proposed answer happens to be right.
  function caseStudy(args, a, b, verdict, cue, why, ask) {
    return { args: args, lines: [a, b], verdict: verdict, cue: cue, why: why, ask: ask };
  }
  var reasoning = {
    'five-frame': caseStudy(['10101', 1, 2, 'How many dots are on this five-frame?'],
      'There are two spaces on the left, so I count two dots there.', 'I see two more dots on the right. That makes four.',
      'A', 'Look just to the left of the divider. Touch the spaces with a dot.',
      'One space on the left is empty. Count one dot on the left and two on the right.',
      'How could you show the dots you counted without moving them?'),
    'ten-frame': caseStudy(['1111101010', 5, 2, 'How many dots are on this ten-frame?'],
      'The top row gives me five dots.', 'I see two more below. I count on to six, seven.',
      'Both', 'Cover the bottom row. How many dots are you starting with?',
      'The full row counts as five. The two dots below still count as two, even with a gap.',
      'Would the count change if the two bottom dots were side by side?'),
    'count-on': caseStudy([5, 3],
      'I start at five and need three jumps.', 'I say five, six, seven. I land on seven.',
      'B', 'Say a number when you land. Did you move before you said five?',
      'Five is where we start. The three landings are six, seven and eight.',
      'Where is your finger before jump one? Where is it just after?'),
    'doubles': caseStudy([12, 12],
      'Each pair counts as one dot.', 'I see twelve pairs, so I have twelve dots.',
      'A', 'Cover every pair except one. How many dots do you see?',
      'A pair is one group of two dots. Twelve pairs mean twelve twos, or twenty-four dots.',
      'What does twelve count in the picture? What does twenty-four count?'),
    'near-doubles': caseStudy([13, 12],
      'I match twelve pairs and double twelve to get twenty-four.', 'I include the one dot left over. That gives twenty-five.',
      'Both', 'Look at the ends of the rows after the pairs are matched.',
      'The double uses twelve dots in each row. Only the longer row has one more dot.',
      'Which dot is outside the double? How do you know it was counted just once?'),
    'make-ten': caseStudy([6, 7],
      'I use four of the seven to reach ten.', 'I add seven to ten. My answer is seventeen.',
      'B', 'Break seven into two parts. What part did you already use?',
      'Four of the seven are already in the ten. Only three are left to add.',
      'How can you check that your two jumps add up to seven?'),
    'bridge-ten': caseStudy([13, 6, true],
      'I subtract three to get from thirteen to ten.', 'I subtract the other three. I land on seven.',
      'Both', 'Trace each jump to the left. Check their total distance.',
      'Two jumps of three take away six altogether. Both jumps move left.',
      'How could addition check the landing point?'),
    'equal-sharing': caseStudy([20, 5, 'share'],
      'The five tells me to put five counters in each group.', 'That makes four groups, so each child gets four counters.',
      'A', 'Find what the number five names in the question.',
      'Four is the right number for a different reason. We need five groups, one per child. Sharing twenty among five puts four in each.',
      'How could you draw the five children before sharing any counters?'),
    'equal-groups': caseStudy([21, 3, 'group'],
      'I circle three counters at a time and make seven circles.', 'Each circle has three counters. My answer is three groups.',
      'B', 'What are you counting when you point to a whole circle?',
      'Three tells how many are inside one group. There are seven groups to count.',
      'What does each number mean in the check 7 × 3 = 21?'),
    'full-groups': caseStudy([14, 3, 'full'],
      'I use twelve beads for four bracelets and have two beads left.', 'I count those two as another bracelet. I can make five.',
      'B', 'How many beads does a bracelet need to be complete?',
      'The last two beads are one short. Only four bracelets have all three beads.',
      'How many more beads would it take to make five complete bracelets?'),
    'enough-space': caseStudy([14, 3, 'fit'],
      'Four full cars can take twelve riders. Two still need seats.', 'I need a fifth car even though it will not be full.',
      'Both', 'Count how many riders have seats if there are just four cars.',
      'Every rider needs a seat. Four cars hold too few and five have room for all fourteen.',
      'How many empty seats will there be in the fifth car?'),
    'equivalent-fractions': caseStudy([3, 4, 3],
      'I split each fourth into three pieces but keep the count of shaded pieces at three.', 'Now the fraction is 3/12.',
      'A', 'Trace the shaded length on both strips. Does it reach the same point?',
      'Each shaded fourth splits into three smaller pieces too. Nine twelfths cover the original three fourths.',
      'How many twelfths fit into just one shaded fourth?'),
    'like-denominators': caseStudy([2, 9, 4, 9, '+'],
      'Both strips use ninths. I add two and four shaded pieces.', 'The total is six ninths. I can also write 2/3.',
      'Both', 'Group the ninths into three equal sections. How many sections do six ninths fill?',
      'Six ninths fill two groups of three ninths each. That covers two of the three equal sections.',
      'Where would you mark thirds on a strip of ninths?'),
    'unlike-denominators': caseStudy([1, 3, 1, 5, '+'],
      'I add the bottom numbers. Three plus five gives eight equal pieces.', 'I add the top numbers to get 2/8.',
      'A', 'Can you split both thirds and fifths into a whole number of eighths?',
      'Thirds and fifths have different sizes. Fifteenths fit both. Five fifteenths plus three fifteenths gives eight fifteenths.',
      'How can you tell 2/8 is too small even before finding a common denominator?'),
    'decimal-to-percent': caseStudy([6, 'decimal'],
      'I see six little squares shaded out of a hundred.', 'Six shaded squares means sixty percent.',
      'B', 'Compare one small square with a full row of ten.',
      'Six squares are six hundredths, or 6%. Sixty percent would shade six whole rows.',
      'What would 0.6 look like on this grid?'),
    'percent-to-decimal': caseStudy([9, 'percent'],
      'Nine percent means nine squares out of a hundred.', 'There are zero full rows and nine single squares. I write 0.09.',
      'Both', 'Look for the digit that records full rows.',
      'The zero keeps the tenths place. The nine belongs in the hundredths place.',
      'How would the picture change if you wrote 0.9 instead?'),
    'fraction-to-percent': caseStudy([[3, 20], 'fraction'],
      'I make twenty equal groups of five squares each.', 'The top number is three, so I shade three squares. That is 3%.',
      'B', 'Does the three count groups or individual squares?',
      'Three groups of five cover fifteen squares out of a hundred. That is 15%.',
      'How many more squares would be shaded for one more twentieth?'),
    'combine-and-share': caseStudy(['share', 18, 6, 3, 'We share 18 blue and 6 yellow beads equally among 3 friends. The box has 2 lids. How many beads per friend?',
      ['18 blue beads', '6 yellow beads', '3 friends', '2 lids'], 'beads per friend'],
      'I add all the beads. There are twenty-four.', 'I share them among three friends. Each gets eight beads.',
      'Both', 'Which numbers count beads? Which number counts the shares?',
      'Both colors go into the total. The number of lids has no effect on the three equal shares.',
      'How could you use multiplication to check that every bead was shared?'),
    'groups-then-change': caseStudy(['take', 3, 7, 6, 'A farm has 3 rows of 7 plants. We pick fruit from 6 plants. A basket holds 4 apples. How many plants are still untouched?',
      ['3 rows', '7 per row', '6 picked from', '4 apples'], 'untouched plants'],
      'I add three and seven. We started with ten plants.', 'I take away six, so four plants are untouched.',
      'A', 'How many plants does each of the three rows contribute?',
      'Each row has seven plants. Three sevens make twenty-one. Six of those plants were used, leaving fifteen untouched.',
      'How could you draw the rows to show why adding three and seven misses plants?'),
    'missing-start': caseStudy([[8, -2], 15, 'A player gained 8 points and then lost 2 points. The game ended with 15 points. How many points did the player start with?', 'points'],
      'I undo the loss by adding two to fifteen. That gives seventeen.', 'I add eight to seventeen. The player started with twenty-five.',
      'B', 'Which operation undoes a gain? Check your start by playing the changes forward.',
      'The first change added eight, so undo it by subtracting eight from seventeen. Starting at nine gives fifteen at the end.',
      'What would happen if you started at twenty-five and played the changes forward?'),
    'linear-systems-intersect': caseStudy([3, 1, 1, 9],
      'I set 3x + 1 equal to x + 9 to find where the two lines share the same y.', 'I add x to both sides and get 4x + 1 = 9.',
      'B', 'How do you move +x off the right side to keep both sides balanced?',
      'Subtract x from both sides: 3x − x = 2x, so 2x + 1 = 9, 2x = 8, and x = 4.',
      'How can you check x = 4 in both y = 3x + 1 and y = x + 9?'),
    'quadratic-area-factor': caseStudy([3, 7, 'const'],
      'I fill the top-left box with x² and the two middle boxes with 3x and 7x.', 'I add 3 + 7 to put 10 in the bottom-right constant corner.',
      'B', 'Each box inside an area model is found by multiplying its row edge by its column edge.',
      'The constant corner is 3 × 7 = 21, not 3 + 7. Adding gives the middle term 10x, multiplying gives 21.',
      'Which two boxes add to 10x and which box multiplies to 21?'),
    'data-center-outlier': caseStudy([[18, 4, 14, 6, 8], 'median'],
      'I look at the list 18, 4, 14, 6, 8 and pick the middle position right away.', 'So the median must be 14.',
      'A', 'Are the values ordered from least to greatest yet?',
      'You must sort first: 4, 6, 8, 14, 18. The true middle value is 8, not 14.',
      'Why does picking the middle of an unsorted list give the wrong median?')
  };

  var reasonReplies = {
    'five-frame': 'I can touch each dot once. I can cover the two empty spaces to check.',
    'ten-frame': 'Moving dots without adding or taking any away keeps the count at seven.',
    'count-on': 'My finger starts on 5. After jump one, it is on 6.',
    'doubles': 'Twelve counts the pairs. Twenty-four counts all the dots in those pairs.',
    'near-doubles': 'The thirteenth dot in the top row has no partner. I add it once after doubling twelve.',
    'make-ten': 'The jumps are 4 and 3. Together they use all 7.',
    'bridge-ten': 'I add back what I took away. 7 + 6 = 13.',
    'equal-sharing': 'I draw five circles, one per child, and deal one counter to each circle at a time.',
    'equal-groups': 'Seven groups with three counters in each group make twenty-one counters altogether.',
    'full-groups': 'Five bracelets need fifteen beads. I have fourteen, so I need one more.',
    'enough-space': 'Two riders take two of the three seats in the last car. One seat stays empty.',
    'equivalent-fractions': 'I can line up three twelfths under one fourth. Both lengths match.',
    'like-denominators': 'I mark the ends of the third and sixth pieces. The three sections have equal lengths.',
    'unlike-denominators': 'Two eighths equal one fourth. One fourth is already smaller than one third, even before adding one fifth.',
    'decimal-to-percent': 'I would shade six full rows, or sixty squares in all.',
    'percent-to-decimal': 'Nine tenths covers nine full rows. That would be ninety squares.',
    'fraction-to-percent': 'Each twentieth is five squares, so I would shade five more.',
    'combine-and-share': 'Three shares of eight give 3 × 8 = 24 beads. That matches 18 + 6.',
    'groups-then-change': 'I draw three rows of seven dots and count 7, 14, 21. Then I cross out six dots.',
    'missing-start': 'I would get 25 + 8 − 2 = 31. The story ends at 15, so 25 cannot be the start.',
    'linear-systems-intersect': 'At x = 4, the first rule gives 3(4) + 1 = 13 and the second gives 4 + 9 = 13. Both lines pass through (4, 13).',
    'quadratic-area-factor': 'The two x terms add to 3x + 7x = 10x. The constant term is 3 × 7 = 21.',
    'data-center-outlier': 'Because any value could be typed in the middle spot; only sorted order puts half the values below and half above the median.'
  };

  // Keep these four tasks together and out of the cold review. A models one
  // case. Before solving B the learner predicts how the change matters.
  // Only C and D go into the results. Their numbers do not depend on A or B.
  function pair(args, question, right, other, cue, why, ask, listen) {
    return { args: args, predict: { question: question, choices: [right, other], answer: right, cue: cue, why: why },
      explain: { question: ask, listen: listen } };
  }

  var comparisons = {
    'five-frame': pair([
      ['01001', 1, 1, 'How many dots are on the first card?'],
      ['01011', 1, 2, 'How many dots are on the second card?'],
      ['11011', 2, 2, 'How many dots are in this frame?'],
      ['01110', 1, 2, 'A dot marks each prize you won. How many prizes did you win?', 'prizes']
    ], 'Where did a new dot appear on card B?', 'Right of the divider', 'Left of the divider',
      'Line up the cards. Look for a space that went from empty to filled.',
      'The left side stayed the same. Check the dots to the right of the dark line.',
      'How can you use card A to find the total on B without counting every dot?',
      'I see the same two dots and one new dot on the right. I can say two, then three.'),
    'ten-frame': pair([
      ['1111100010', 5, 1, 'How many dots are on the first card?'],
      ['1111100110', 5, 2, 'How many dots are on the second card?'],
      ['1111101101', 5, 3, 'How many dots can you find in these rows?'],
      ['1111110111', 5, 4, 'Each dot is a light that is on. How many lights are on?', 'lights']
    ], 'Which row can you reuse without counting it again?', 'The top row', 'The bottom row',
      'Match the top rows. Then match the bottom rows. Where do all the spaces still look the same?',
      'Both top rows are full. Start with five and look below.',
      'How did the change in the bottom row affect the total?',
      'The five stayed the same. One more dot below changes five and one to five and two. The total rises from six to seven.'),
    'count-on': pair([[7, 3], [7, 4], [11, 2],
      [3, 12, 'You found 3 shells on a walk and 12 more at the beach. How many shells did you find?', 'shells']
    ], 'Start at 7 both times. How will the jumps change in B?', 'One more jump', 'One fewer jump',
      'Trace a jump for each one you add. Compare the numbers you add.',
      'B adds one more. Keep the same starting point and extend the path.',
      'Why do you land one number farther along in B?',
      'I start at 7 both times. Three jumps land on 10. The fourth jump takes me to 11.'),
    'doubles': pair([
      [5, 5, 'Two rows have 5 seats each. How many seats in all?', 'seats'],
      [6, 6, 'Two rows have 6 seats each. How many seats in all?', 'seats'],
      [13, 13], [12, 12, 'Two bakers each make 12 rolls. How many rolls do they make together?', 'rolls']
    ], 'Each row gets one more seat. How much does the total grow?', 'By two seats', 'By one seat',
      'Point to the end of each row. How many rows changed?',
      'One new seat in each row makes a new pair. Use that pair to update the double.',
      'Why does the total grow by two when the size of each row grows by one?',
      'I add a seat to the top row and a seat to the bottom row. The 10 seats become 12.'),
    'near-doubles': pair([[4, 5], [5, 4, 'What is 5 + 4 if you switch the rows?'], [7, 8],
      [12, 13, 'One team has 12 runners and another has 13. How many runners are there in all?', 'runners']
    ], 'Switch the two rows. What happens to the sum?', 'It stays the same', 'It gets larger',
      'Match one dot in each row to make a pair. Look for the single dot in each picture.',
      'Both arrangements have the same pairs and one extra. Only the position of the extra dot changes.',
      'How can the same double help with both sums?',
      'Each has four pairs and a single dot. The single dot moves to the other row. Both sums are 8 + 1 = 9.'),
    'make-ten': pair([[8, 6], [9, 6], [6, 5],
      [6, 9, false, 'A bench has 6 red cushions and 9 blue ones. How many cushions in all?', 'cushions']
    ], 'In B, will you use more or less of the 6 to get to ten?', 'Less of the 6', 'More of the 6',
      'Place a finger at each starting number. Compare the gaps to ten.',
      'Starting at 9 leaves a shorter gap. Keep track of the part of 6 you still need to add.',
      'Why is there more left to add after reaching ten in B?',
      'From 8 I use 2 of the 6, leaving 4. From 9 I use only 1, leaving 5. So I get 14 and 15.'),
    'bridge-ten': pair([[14, 6, true], [14, 7, true], [11, 5, true],
      [16, 8, true, 'There were 16 crayons in a cup. We took out 8. How many remain?', 'crayons']
    ], 'You stop at ten both times. Which jump changes in B?', 'The jump after ten', 'The jump to ten',
      'Point to the start and the stop at ten on both paths. Compare the distances.',
      'Both start at 14 and go back to 10. Compare how much you still need to take away.',
      'Why does B finish one step farther to the left?',
      'I subtract 4 to get to 10 both times. Then I subtract 2 in A and 3 in B. Taking away one more leaves 7 instead of 8.'),
    'equal-sharing': pair([
      [18, 3, 'share', 'Share 18 tiles equally among 3 teams. How many tiles per team?', 'tiles per team'],
      [18, 6, 'share', 'Share 18 tiles equally among 6 teams. How many tiles per team?', 'tiles per team'],
      [6, 2, 'share'], [24, 4, 'share', 'Divide 24 brushes equally among 4 tables. How many brushes go to each table?', 'brushes per table']
    ], 'The same tiles go to twice as many teams. What happens to each share?', 'It gets smaller', 'It gets bigger',
      'Give one tile to every team. Compare how many tiles each round uses.',
      'There are more teams to share the same total. Count how many rounds can reach every team.',
      'Why does each team get half as many tiles in B?',
      'Each of the 3 teams got 6 tiles. Split each share between two teams. Now 6 teams get 3 tiles each.'),
    'equal-groups': pair([[12, 4, 'group'], [12, 6, 'group'], [20, 5, 'group'],
      [6, 2, 'group', 'You bundle 6 pencils in packs of 2. How many packs can you make?', 'packs', 'pencils']
    ], 'You put more in each group in B. What happens to the number of groups?', 'Fewer groups', 'More groups',
      'Use the same 12 counters. Circle one group in each case. Compare what is left.',
      'Each larger group uses up more counters. Count the groups, keeping the total at 12.',
      'How can you check both answers with the same total?',
      'Three groups of 4 make 12. Two groups of 6 also make 12. The groups grew, so I made fewer of them.'),
    'full-groups': pair([[15, 4, 'full'], [16, 4, 'full'], [22, 5, 'full'],
      [18, 6, 'full', 'Each kit needs 6 clips. With 18 clips, how many complete kits can you make?', 'kits', 'clips']
    ], 'Does the extra bead in B let you finish another bracelet?', 'Yes, one more', 'No, the count stays the same',
      'After making three bracelets, compare the loose beads with what a bracelet needs.',
      'The new bead fills the gap in the last group. Count only the complete bracelets.',
      'Why can you count a fourth bracelet in B but leave beads aside in A?',
      'With 15 beads I have 3 groups of 4 and 3 beads left. One more bead finishes the last group, so 16 beads make 4 bracelets.'),
    'enough-space': pair([[16, 4, 'fit'], [17, 4, 'fit'], [24, 4, 'fit'],
      [21, 5, 'fit', 'A crate holds up to 5 melons. How many crates do you need for all 21 melons?', 'crates', 'melons']
    ], 'Can the same number of cars carry everyone in B?', 'No, another car is needed', 'Yes, the same cars will do',
      'Fill each seat in the cars for A. Look for a place for the new rider.',
      'The cars in A were full. The new rider needs a seat even if the last car has empty places.',
      'Why is a partly filled car necessary in B?',
      'Four cars have 16 seats. The seventeenth rider still needs a seat, so I need 5 cars even though one car has just one rider.'),
    'equivalent-fractions': pair([[1, 2, 4], [1, 2, 6], [1, 3, 4],
      [2, 4, 2, 'A window is 2/4 open. Write the open part in eighths.']
    ], 'The whole stays the same. Which pieces are smaller?', 'Twelfths', 'Eighths',
      'Line up two identical strips. Think about sharing one strip into more equal parts.',
      'More equal cuts make smaller pieces. Keep the shaded edges lined up as you count them.',
      'How can B have more shaded pieces and still show the same amount?',
      'Both bars stop halfway. Four eighths and six twelfths each cover one half. I need more of the smaller pieces.'),
    'like-denominators': pair([[3, 7, 1, 7, '+'], [3, 7, 1, 7, '−'], [6, 9, 4, 9, '−'],
      [2, 8, 5, 8, '+', 'You walk 2/8 mile and then 5/8 mile. How far do you walk in miles?', 'mile']
    ], 'We switch from adding to subtracting. What stays the same?', 'The size of a piece', 'The number of pieces in the result',
      'Look at the equal parts in each whole. Then look at the sign between the fractions.',
      'Each piece is still a seventh. The sign tells us to join pieces or remove them.',
      'How does one seventh change the starting amount in each problem?',
      'I start at three sevenths. Joining one gives four sevenths. Removing one gives two sevenths. All the pieces are sevenths.'),
    'unlike-denominators': pair([[1, 2, 1, 6, '+'], [1, 2, 1, 6, '−'], [1, 4, 2, 3, '+'],
      [4, 5, 1, 2, '−', 'A jug holds 4/5 liter. You pour out 1/2 liter. How many liters are left?', 'liter']
    ], 'Halves or sixths? Which pieces let you count both amounts in A and B?', 'Sixths', 'Halves',
      'Line up the edges of the shaded parts. Which marks can show both endpoints exactly?',
      'A half covers a whole number of sixths. Use those same units to count forward or back.',
      'Why do the two answers land on opposite sides of one half?',
      'Half is three sixths. Adding one sixth moves up to four sixths. Subtracting one moves down to two sixths.'),
    'decimal-to-percent': pair([[4, 'decimal'], [40, 'decimal'], [3, 'decimal'],
      [72, 'decimal', 'A trail is 0.72 paved. What percentage of the trail is paved?']
    ], 'Which 4 stands for four full rows on a hundred grid?', 'The 4 in 0.4', 'The 4 in 0.04',
      'Read the place right after the point. How much of the grid does a row cover?',
      'A full row is one tenth. Compare four single squares with four rows.',
      'Why is the percentage for 0.4 ten times the percentage for 0.04?',
      'One square is a hundredth. Four single squares show 4%. Four rows of ten squares show 40%.'),
    'percent-to-decimal': pair([[2, 'percent'], [20, 'percent'], [8, 'percent'],
      [54, 'percent', 'A battery has 54% of its charge left. Write the part left as a decimal.']
    ], 'In B, which place will the 2 occupy?', 'Tenths', 'Hundredths',
      'Sketch 20 squares in rows of ten. What fraction of the grid is a full row?',
      'Twenty squares fill two rows. Each row is a tenth of the whole grid.',
      'Why does the 2 move one place to the left from A to B?',
      'Two squares are two hundredths, or 0.02. Twenty squares are two tenths, or 0.20. The second amount is ten times the first.'),
    'fraction-to-percent': pair([[[5, 10], 'fraction'], [[5, 20], 'fraction'], [[11, 20], 'fraction'],
      [[9, 10], 'fraction', 'A class filled 9/10 of a sticker chart. What percentage did they fill?']
    ], 'The top numbers match. Which fraction covers more of the same grid?', '5/10', '5/20',
      'Check the size of a single group when 100 squares are split into 10 groups or 20 groups.',
      'Each tenth covers more squares than each twentieth. Count five groups of the right size.',
      'Why does doubling the bottom number cut the percentage in half here?',
      'Five groups of 10 squares cover 50%. Five groups of 5 squares cover 25%. Each group in B is half as large.'),
    'combine-and-share': pair([
      ['share', 13, 11, 3, 'Share 13 gold and 11 silver stars equally among 3 teams. Each team has 5 flags. How many stars per team?',
        ['13 gold stars', '11 silver stars', '3 teams', '5 flags'], 'stars per team'],
      ['share', 13, 11, 6, 'Share 13 gold and 11 silver stars equally among 6 teams. Each team has 5 flags. How many stars per team?',
        ['13 gold stars', '11 silver stars', '6 teams', '5 flags'], 'stars per team'],
      ['share', 18, 14, 4, 'We have 18 red and 14 blue beads in 2 bags. Share all the beads equally among 4 friends. How many beads per friend?',
        ['18 red beads', '14 blue beads', '2 bags', '4 friends'], 'beads per friend', 2],
      ['share', 23, 12, 5, 'At 9 o’clock, share 23 pears and 12 apples equally among 5 baskets. How many pieces of fruit per basket?',
        ['9 o’clock', '23 pears', '12 apples', '5 baskets'], 'pieces per basket', 0]
    ], 'Which calculation will change in B?', 'Sharing the stars', 'Finding the total stars',
      'Circle what we share and underline who receives a share. Check which number changed.',
      'The stars stay the same. The number of teams receiving them changes. Leave out the flags.',
      'How does the number of teams change each share while the total stays fixed?',
      'There are 24 stars both times. Three teams get 8 each. With twice as many teams, the share falls to 4. The flags do not change the stars.'),
    'groups-then-change': pair([
      ['take', 4, 5, 6, 'A shop has 4 trays of 5 buns. Each bun costs 2 dollars. The shop sells 6 buns. How many remain?',
        ['4 trays', '5 per tray', '2 dollars', '6 sold'], 'buns', 2],
      ['take', 5, 5, 6, 'A shop has 5 trays of 5 buns. Each bun costs 2 dollars. The shop sells 6 buns. How many remain?',
        ['5 trays', '5 per tray', '2 dollars', '6 sold'], 'buns', 2],
      ['take', 6, 6, 8, 'On shelf 3 there are 6 packs of 6 pens. You use 8 pens. How many are unused?',
        ['shelf 3', '6 packs', '6 per pack', '8 used'], 'pens', 0],
      ['take', 3, 12, 9, 'Each of 3 teams gets 12 cones. They use 9 cones in all for a 5-minute race. How many cones are unused?',
        ['3 teams', '12 per team', '9 used', '5 minutes'], 'cones']
    ], 'One tray is added. How much more will be left in B?', 'Five more buns', 'One more bun',
      'Point to a whole tray. Check the number on it and the number sold each time.',
      'A tray is a group of five. Both shops sell the same number of buns.',
      'Why does one extra tray change the answer by five?',
      'The total grows from 20 to 25 buns. Taking 6 from each leaves 14 and 19. The extra tray still makes a difference of 5.'),
    'missing-start': pair([
      [[6, -3], 19, 'We put in 6 blocks and took out 3. Now there are 19 blocks. How many were there at first?', 'blocks'],
      [[6, -5], 19, 'We put in 6 blocks and took out 5. Now there are 19 blocks. How many were there at first?', 'blocks'],
      [[-7, 5], 22, 'We lent 7 books and got 5 back. Now there are 22 books. How many were there at first?', 'books'],
      [[11, -6], 30, 'A train picked up 11 riders. Then 6 got off. Now 30 are aboard. How many were aboard at the start?', 'riders']
    ], 'Both stories end at 19. Which needs more blocks at the start?', 'Story B', 'Story A',
      'Work backward from 19. Imagine putting back the blocks taken out in each story.',
      'More blocks came out in B. Undo that last change before undoing the 6 that went in.',
      'Why must B start with two more blocks even though the endings match?',
      'I undo the loss first. I get 22 in A and 24 in B. Removing the 6 added to each leaves starting amounts of 16 and 18.'),
    'linear-systems-intersect': pair([
      [2, 2, 1, 4],
      [2, 2, 1, 6],
      [3, 1, 1, 5],
      [2, 2, 1, 5, 'Two streaming plans cost y = 2x + 2 and y = x + 5. At how many months x do they cost the same?', 'months']
    ], 'Line 2 starts higher in B (y = x + 6 vs y = x + 4). How does the meeting x-value change?', 'It moves right (larger x)', 'It moves left (smaller x)',
      'Compare how many steps x it takes for the steeper line (slope 2) to catch up to the higher head start.',
      'The steeper line needs more steps to close a bigger starting gap, so x grows from 2 to 4.',
      'Why did raising the y-intercept by 2 move the intersection x by 2?',
      'Line 1 gains 1 unit per step on Line 2 (slope difference 2 − 1 = 1), so catching up 2 extra units takes 2 more steps.'),
    'quadratic-area-factor': pair([
      [2, 3, 'mid'],
      [3, 4, 'const'],
      [4, 5, 'const'],
      [4, 5, 'mid', 'Find the middle x-coefficient b when expanding (x + 4)(x + 5) = x² + bx + 20.', '']
    ], 'Changing (x + 2)(x + 3) to (x + 3)(x + 4) increases each edge by 1. How does the constant corner change?', 'Grows from 6 to 12', 'Stays at 6',
      'Multiply row edge × column edge in both constant corners: 2 × 3 = 6 versus 3 × 4 = 12.',
      'Increasing each edge by 1 multiplies 3 × 4 = 12 instead of 2 × 3 = 6.',
      'How did the constant corner change compared to the middle term?',
      'The middle term grew from 5x to 7x (+2x), while the corner grew from 2 × 3 = 6 to 3 × 4 = 12 (+6).'),
    'data-center-outlier': pair([
      [[4, 6, 8, 10, 12], 'mean'],
      [[4, 6, 8, 10, 32], 'mean'],
      [[13, 3, 9, 5, 7], 'median'],
      [[10, 2, 8, 4, 6], 'median', 'Five travel times are 10, 2, 8, 4, 6 minutes. What is the median time?', 'minutes']
    ], 'The highest value jumps from 12 to 32 in B. Which measure shifts much more?', 'The Mean', 'The Median',
      'Compute the middle position (8) versus the average when 20 extra points are shared across 5 values.',
      'The mean jumps by 20 ÷ 5 = 4 (from 8 to 12), while the median stays right at 8.',
      'Why is median preferred when a dataset has an extreme outlier?',
      'The mean shares the outlier across every value, pulling it up; the median only depends on the middle rank.')
  };

  // Observable starting points for teachers, never labels in a learner file.
  var whenToTeach = {
    'five-frame': 'The learner counts blank spaces or starts over at the divider.',
    'ten-frame': 'The learner recounts a full row each time or skips dots in the second row.',
    'count-on': 'The learner says the starting number on the first jump.',
    'doubles': 'The learner names the number of pairs when asked for the total number of dots.',
    'near-doubles': 'The learner finds a double and overlooks the single dot in the longer row.',
    'make-ten': 'After reaching ten, the learner adds the whole second number again.',
    'bridge-ten': 'The learner reaches ten and loses track of how much is left to subtract.',
    'equal-sharing': 'The learner knows how many groups to make and needs help finding the amount in one share.',
    'equal-groups': 'The learner knows the group size and needs help finding the number of groups.',
    'full-groups': 'The learner counts a partly filled group as a complete set.',
    'enough-space': 'The learner counts only full groups and leaves someone without a seat.',
    'equivalent-fractions': 'The learner changes the denominator while keeping the original numerator.',
    'like-denominators': 'The learner adds or subtracts the bottom numbers even when the pieces match.',
    'unlike-denominators': 'The learner combines counts before making the pieces the same size.',
    'decimal-to-percent': 'The learner reads a decimal as a percent without checking its place value.',
    'percent-to-decimal': 'The learner writes a single-digit percent in the tenths place.',
    'fraction-to-percent': 'The learner uses the numerator as a percent without comparing it to one hundred.',
    'combine-and-share': 'The learner shares one amount and leaves out the other part of the total.',
    'groups-then-change': 'The learner adds the number of groups to the group size or stops at the starting total.',
    'missing-start': 'The learner begins at the ending amount and repeats the changes in the same direction.',
    'linear-systems-intersect': 'The learner solves only one line or adds instead of subtracting variable terms when setting equations equal.',
    'quadratic-area-factor': 'The learner writes (x + a)(x + b) = x² + ab, dropping the middle linear terms ax + bx.',
    'data-center-outlier': 'The learner picks the middle of an unsorted list or confuses mean and median under outliers.'
  };

  // Three separate checks. Within each set of three the last task asks
  // for an application. The mixer rotates skills through these positions.
  // Keep the same item IDs when a teacher changes the other two skills.
  var rounds = {
    'five-frame': [
      ['10110', 1, 2, 'How many filled spaces do you see?'],
      ['10010', 1, 1, 'How many dots are inside the frame?'],
      ['11110', 2, 2, 'A dot stands for a star you earned. How many stars did you earn?', 'stars'],
      ['01101', 1, 2, 'Look across the divider. How many dots are there?'],
      ['11000', 2, 0, 'How many dots are on the whole card?'],
      ['00100', 0, 1, 'Each dot marks a pet in the yard. How many pets are outside?', 'pet'],
      ['00101', 0, 2, 'Count the dots in this row. How many are there?'],
      ['01000', 1, 0, 'How many spaces hold a dot?', 'dot'],
      ['11100', 2, 1, 'One player stands on each dot. How many players are there?', 'players']
    ],
    'ten-frame': [
      ['1111100011', 5, 2, 'Look at the two rows. How many dots do they show?'],
      ['1111110101', 5, 3, 'How many filled spaces are in the whole frame?'],
      ['1111100001', 5, 1, 'A dot marks each seed that grew. How many seeds grew?', 'seeds'],
      ['1111111110', 5, 4, 'How many spaces on the card have a dot?'],
      ['1111110010', 5, 2, 'How many dots do you see across both rows?'],
      ['1111100111', 5, 3, 'One team scored a goal for each dot. How many goals did it score?', 'goals'],
      ['1111101000', 5, 1, 'How many spaces are filled with dots?'],
      ['1111111010', 5, 3, 'How many dots are on this two-row card?'],
      ['1111101100', 5, 2, 'There is one frog on each dot. How many frogs are there?', 'frogs']
    ],
    'count-on': [
      [10, 2], [5, 13], [8, 5, 'A trail has 8 red signs and 5 blue signs. How many signs are on the trail?', 'signs'],
      [3, 11], [7, 5], [2, 13, 'You pick 2 plums, then 13 more. How many plums do you pick?', 'plums'],
      [12, 4], [2, 4], [10, 4, 'There are 10 bikes at the rack. Then 4 more arrive. How many bikes are there now?', 'bikes']
    ],
    'doubles': [
      [4, 4, 'What is double 4?'], [7, 7, 'Add 7 to another 7. What is the total?'],
      [9, 9, 'There are 9 trees on each side of a path. How many trees are on the two sides?', 'trees'],
      [8, 8, 'What is the sum of two eights?'], [3, 3, 'What is double 3?'],
      [10, 10, 'Each of two teams has 10 flags. How many flags do they have together?', 'flags'],
      [6, 6, 'What is double 6?'], [11, 11, 'What is the total of 11 and 11?'],
      [5, 5, 'You put 5 red beads and 5 blue beads on a string. How many beads did you use?', 'beads']
    ],
    'near-doubles': [
      [2, 3], [7, 6, 'One row has 7 dots and one has 6. How many dots in all?', 'dots'], [9, 10, 'There are 9 owls in a tree and 10 on a roof. How many owls are there?', 'owls'],
      [6, 5, 'Find the sum of 6 and 5.'], [11, 12], [4, 3, 'One basket holds 4 balls and another holds 3. How many balls in all?', 'balls'],
      [8, 9], [11, 10], [7, 8, 'We caught 7 fish in the morning and 8 in the afternoon. How many fish did we catch?', 'fish']
    ],
    'make-ten': [
      [5, 7], [9, 9], [4, 9, false, 'We drew 4 lions and 9 zebras. How many animals did we draw?', 'animals'],
      [3, 9], [4, 7], [7, 7, false, 'You scored 7 points on each of two turns. How many points did you score?', 'points'],
      [4, 8], [8, 8], [5, 9, false, 'A nest has 5 twigs. A bird adds 9 more. How many twigs now?', 'twigs']
    ],
    'bridge-ten': [
      [12, 4, true], [13, 8, true], [15, 8, true, 'We packed 15 lunches and handed out 8. How many are left?', 'lunches'],
      [11, 8, true], [17, 9, true], [17, 8, true, 'There were 17 lamps on. We turned off 8. How many are still on?', 'lamps'],
      [13, 4, true], [15, 9, true], [11, 7, true, 'A box held 11 tea bags. We used 7. How many are left?', 'tea bags']
    ],
    'equal-sharing': [
      [8, 2, 'share'], [18, 6, 'share', 'Divide 18 cards equally among 6 players. How many cards per player?', 'cards per player'],
      [10, 5, 'share', 'Place 10 flowers equally in 5 vases. How many flowers go in each vase?', 'flowers per vase'],
      [20, 5, 'share', 'Divide 20 counters equally into 5 cups. How many per cup?', 'counters per cup'], [18, 3, 'share', 'Deal 18 tiles equally into 3 piles. How many tiles per pile?', 'tiles per pile'],
      [12, 4, 'share', 'Four friends share 12 crackers equally. How many does each get?', 'crackers per friend'],
      [6, 3, 'share'], [12, 2, 'share'],
      [15, 3, 'share', 'A coach divides 15 hats equally among 3 teams. How many hats per team?', 'hats per team']
    ],
    'equal-groups': [
      [8, 2, 'group', 'Put 8 mittens in sets of 2. How many sets can you make?', 'sets', 'mittens'], [10, 2, 'group'],
      [12, 6, 'group', 'A baker packs 6 buns per bag. How many bags can 12 buns fill?', 'bags', 'buns'],
      [6, 3, 'group'], [18, 3, 'group', 'Put 18 shells in groups of 3. How many groups are there?', 'groups', 'shells'],
      [20, 4, 'group', 'Each table seats 4 guests. How many tables will seat exactly 20 guests?', 'tables', 'guests'],
      [12, 3, 'group', 'Pack 12 socks in sets of 3. How many sets can you make?', 'sets', 'socks'], [18, 6, 'group', 'Make stacks of 6 with 18 books. How many stacks?', 'stacks', 'books'],
      [15, 3, 'group', 'We have 15 dice. Each game needs 3 dice. How many games can we play at once?', 'games', 'dice']
    ],
    'full-groups': [
      [23, 4, 'full'], [24, 4, 'full'], [16, 6, 'full', 'Each sign needs 6 pins. How many signs can you finish with 16 pins?', 'signs', 'pins'],
      [15, 5, 'full'], [26, 6, 'full'], [17, 3, 'full', 'A craft kit needs 3 sticks. How many complete kits can you pack with 17 sticks?', 'kits', 'sticks'],
      [22, 6, 'full'], [12, 3, 'full'], [22, 4, 'full', 'Each robot needs 4 wheels. How many robots can you finish with 22 wheels?', 'robots', 'wheels']
    ],
    'enough-space': [
      [10, 6, 'fit'], [15, 5, 'fit'], [27, 6, 'fit', 'Each box can hold up to 6 jars. How many boxes do you need for all 27 jars?', 'boxes', 'jars'],
      [20, 4, 'fit'], [19, 5, 'fit'], [16, 3, 'fit', 'Each bench seats up to 3 students. What is the fewest benches needed for all 16 students?', 'benches', 'students'],
      [28, 5, 'fit'], [10, 3, 'fit'], [12, 6, 'fit', 'Each page fits up to 6 photos. How many pages do you need for all 12 photos?', 'pages', 'photos']
    ],
    'equivalent-fractions': [
      [1, 3, 2], [2, 3, 2], [1, 4, 2, 'A jug is 1/4 full. Write the same amount in eighths.'],
      [1, 2, 5], [3, 6, 2], [1, 3, 3, 'A wall is 1/3 painted. Write that part in ninths.'],
      [3, 4, 3, 'Write 3/4 as a fraction with 12 equal parts in the whole.'], [5, 6, 2],
      [4, 5, 2, 'You have read 4/5 of a book. Write the same part in tenths.']
    ],
    'like-denominators': [
      [1, 6, 4, 6, '+'], [5, 7, 2, 7, '−'],
      [3, 10, 4, 10, '+', 'A walk has two parts, 3/10 mile and 4/10 mile. How long is the walk in miles?', 'mile'],
      [6, 8, 1, 8, '−'], [3, 9, 1, 9, '+'],
      [4, 5, 1, 5, '−', 'You have 4/5 meter of ribbon. Cut off 1/5 meter. How much remains in meters?', 'meter'],
      [2, 7, 4, 7, '+'], [9, 10, 4, 10, '−'],
      [1, 8, 4, 8, '+', 'A cook mixes 1/8 cup of oil and 4/8 cup of milk. How many cups in all?', 'cup']
    ],
    'unlike-denominators': [
      [1, 3, 1, 2, '+'], [7, 8, 1, 4, '−'],
      [2, 5, 1, 3, '+', 'You walk 2/5 mile, then 1/3 mile. How far do you walk in miles?', 'mile'],
      [5, 6, 1, 2, '−'], [1, 5, 1, 2, '+'],
      [2, 3, 1, 4, '−', 'You have 2/3 yard of cloth and use 1/4 yard. How many yards remain?', 'yard'],
      [3, 8, 1, 2, '+'], [2, 3, 1, 5, '−'],
      [1, 4, 1, 6, '+', 'A seedling grows 1/4 inch one week and 1/6 inch the next. How many inches does it grow?', 'inch']
    ],
    'decimal-to-percent': [
      [14, 'decimal'], [70, 'decimal'], [7, 'decimal', 'We painted 0.07 of a mural. What percentage of the mural did we paint?'],
      [2, 'decimal'], [62, 'decimal'], [50, 'decimal', 'A tank is 0.5 full. What percent of the tank is full?'],
      [90, 'decimal'], [37, 'decimal'], [16, 'decimal', 'You walked 0.16 of a route. What percentage did you walk?']
    ],
    'percent-to-decimal': [
      [15, 'percent'], [3, 'percent'], [60, 'percent', 'A garden is 60% planted. Write the planted part as a decimal.'],
      [80, 'percent'], [26, 'percent'], [5, 'percent', 'A store offers 5% off. Write the discount rate as a decimal.'],
      [12, 'percent'], [30, 'percent'], [47, 'percent', 'A class collected 47% of its goal. Write the part collected as a decimal.']
    ],
    'fraction-to-percent': [
      [[1, 10], 'fraction'], [[13, 20], 'fraction'],
      [[4, 10], 'fraction', 'On a rosebush, 4/10 of the buds are open. What percentage of the buds are open?'],
      [[7, 20], 'fraction'], [[8, 10], 'fraction'],
      [[1, 20], 'fraction', 'A pond covers 1/20 of a park. What percentage does it cover?'],
      [[6, 10], 'fraction'], [[17, 20], 'fraction'],
      [[2, 10], 'fraction', 'A team has played 2/10 of its games. What percentage has it played?']
    ],
    'combine-and-share': [
      ['share', 9, 15, 4, 'We have 9 large and 15 small shells. Each has 2 stripes. Share all the shells among 4 boxes equally. How many per box?',
        ['9 large', '15 small', '2 stripes', '4 boxes'], 'shells per box', 2],
      ['share', 14, 6, 5, 'Share 14 blue and 6 red balls equally among 5 teams. The game lasts 10 minutes. How many balls per team?',
        ['14 blue', '6 red', '5 teams', '10 minutes'], 'balls per team'],
      ['share', 11, 10, 3, 'A hall has 4 doors. Divide 11 tall and 10 short chairs equally into 3 rows. How many chairs per row?',
        ['4 doors', '11 tall', '10 short', '3 rows'], 'chairs per row', 0],
      ['share', 20, 12, 4, 'Put 20 pens and 12 pencils into 4 equal kits. A kit costs 5 dollars. How many items per kit?',
        ['20 pens', '12 pencils', '4 kits', '5 dollars'], 'items per kit'],
      ['share', 17, 13, 5, 'At 8 o’clock, share 17 apples and 13 pears equally among 5 bins. How many pieces of fruit per bin?',
        ['8 o’clock', '17 apples', '13 pears', '5 bins'], 'pieces per bin', 0],
      ['share', 19, 23, 6, 'We have 19 red cups and 23 green cups in 2 bags. Put the cups equally on 6 tables. How many cups per table?',
        ['19 red cups', '23 green', '2 bags', '6 tables'], 'cups per table', 2],
      ['share', 13, 14, 3, 'A store has 6 shelves. Divide 13 hats and 14 scarves equally among 3 boxes. How many items in each box?',
        ['6 shelves', '13 hats', '14 scarves', '3 boxes'], 'items per box', 0],
      ['share', 12, 18, 5, 'Share 12 oak and 18 maple leaves equally among 5 groups. Each group has 2 bags. How many leaves per group?',
        ['12 oak leaves', '18 maple', '5 groups', '2 bags'], 'leaves per group'],
      ['share', 23, 9, 4, 'We found 23 smooth stones and 9 rough stones in 7 minutes. Make 4 equal piles. How many stones per pile?',
        ['23 smooth', '9 rough', '7 minutes', '4 piles'], 'stones per pile', 2]
    ],
    'groups-then-change': [
      ['take', 5, 4, 6, 'There are 5 boxes of 4 balls. Each ball costs 3 dollars. We give away 6 balls. How many remain?',
        ['5 boxes', '4 per box', '3 dollars', '6 given away'], 'balls', 2],
      ['take', 3, 6, 5, 'On shelf 2 there are 3 packs of 6 pens. We use 5 pens. How many pens are unused?',
        ['shelf 2', '3 packs', '6 per pack', '5 used'], 'pens', 0],
      ['take', 4, 8, 9, 'A bakery makes 4 trays of 8 pies. It sells 9 pies in 2 hours. How many pies are left?',
        ['4 trays', '8 per tray', '9 sold', '2 hours'], 'pies'],
      ['take', 6, 3, 7, 'We have 6 bags of 3 apples and 4 empty bowls. We eat 7 apples. How many apples remain?',
        ['6 bags', '3 per bag', '4 bowls', '7 eaten'], 'apples', 2],
      ['take', 5, 9, 8, 'There are 5 rows of 9 seats. Then 8 seats fill in 2 minutes. How many seats are still empty?',
        ['5 rows', '9 per row', '8 filled', '2 minutes'], 'empty seats'],
      ['take', 3, 10, 12, 'A shop opens at 9. It starts with 3 boxes of 10 hats. It sells 12 hats. How many remain?',
        ['opens at 9', '3 boxes', '10 per box', '12 sold'], 'hats', 0],
      ['take', 4, 9, 13, 'We pack 4 bags of 9 seeds. We plant 13 seeds in 2 rows. How many seeds are still in the bags?',
        ['4 bags', '9 per bag', '13 planted', '2 rows'], 'seeds'],
      ['take', 7, 4, 6, 'A team has 7 sets of 4 cones. The race lasts 5 minutes. They use 6 cones. How many are unused?',
        ['7 sets', '4 per set', '5 minutes', '6 used'], 'cones', 2],
      ['take', 6, 5, 12, 'A trip lasts 2 days. We bring 6 packs of 5 snacks and eat 12 snacks. How many snacks are left?',
        ['2 days', '6 packs', '5 per pack', '12 eaten'], 'snacks', 0]
    ],
    'missing-start': [
      [[5, -2], 14, 'We added 5 cards and gave away 2. Now we have 14 cards. How many did we start with?', 'cards'],
      [[-4, 7], 18, 'After losing 4 marbles and winning 7, I have 18. How many did I have before playing?', 'marbles'],
      [[8, -6], 20, 'A tram picked up 8 people. Then 6 got off. There are now 20 aboard. How many were aboard at first?', 'people'],
      [[-9, 5], 16, 'We spent 9 coins and earned 5. Now we have 16 coins. How many did we have at first?', 'coins'],
      [[6, -8], 11, 'A class found 6 shells and gave 8 away. Now it has 11 shells. How many were there to begin with?', 'shells'],
      [[-7, 3], 23, 'A shop sold 7 lamps and got 3 new ones. It has 23 lamps now. How many were there before the sale?', 'lamps'],
      [[11, -4], 28, 'We added 11 beads and removed 4. There are 28 beads now. How many were there at first?', 'beads'],
      [[-5, 9], 20, '5 birds flew away and 9 landed. There are 20 birds now. How many were there before any flew away?', 'birds'],
      [[9, -7], 24, 'A library got 9 new books and lent out 7. Now it has 24 books on the shelf. How many were on the shelf at first?', 'books']
    ],
    'linear-systems-intersect': [
      [2, 1, 1, 2], [3, 0, 1, 2], [2, 3, 1, 6, 'Bike shop A charges $2/hr + $3. Shop B charges $1/hr + $6. At how many hours do they cost the same?', 'hours'],
      [3, 1, 1, 7], [2, 0, 1, 5], [4, 1, 2, 7, 'Tank A fills at 4 L/min from 1 L. Tank B fills at 2 L/min from 7 L. After how many minutes are they equal?', 'minutes'],
      [3, 2, 1, 6], [2, -1, 1, 3], [5, 0, 3, 8, 'Car A travels 5 km/min from 0. Car B travels 3 km/min from 8 km ahead. After how many minutes do they meet?', 'minutes']
    ],
    'quadratic-area-factor': [
      [1, 3, 'const'], [2, 5, 'mid'], [3, 4, 'const', 'A square frame expands to (x + 3) by (x + 4). What is the constant corner area?', ''],
      [2, 6, 'mid'], [3, 6, 'const'], [4, 7, 'mid', 'Expand (x + 4)(x + 7). What is the coefficient of x in the middle term?', ''],
      [1, 5, 'const'], [5, 6, 'mid'], [2, 8, 'const', 'Expand (x + 2)(x + 8). What is the constant term c?', '']
    ],
    'data-center-outlier': [
      [[8, 2, 10, 4, 6], 'median'], [[3, 5, 7, 9], 'mean'], [[14, 6, 12, 8, 10], 'median', 'Five heights are 14, 6, 12, 8, 10 cm. What is the median?', 'cm'],
      [[7, 3, 11, 5, 9], 'median'], [[2, 4, 6, 8], 'mean'], [[15, 5, 25, 10, 20], 'median', 'Five test times are 15, 5, 25, 10, 20 min. What is the median?', 'min'],
      [[9, 1, 7, 3, 5], 'median'], [[5, 7, 9, 11], 'mean'], [[18, 6, 12, 8, 10], 'median', 'Five lap counts are 18, 6, 12, 8, 10. What is the median?', 'laps']
    ]
  };

  // These three examples belong only to step practice. The third one
  // changes the context and stays covered until both earlier examples close.
  function sequence(a, b, finish, ask, listen, examples) {
    return { names: [a, b, finish], ask: ask, listen: listen, examples: examples };
  }
  var stepPractice = {
    'five-frame': sequence('Look left', 'Look right', 'Put both sides together',
      'What does the empty side add to the score?', 'It adds zero. The single dot on the left is the only point.', [
        ['10100', 1, 1, 'How many dots do the two sides show together?'],
        ['00111', 0, 3, 'How many dots are on the next card?'],
        ['10000', 1, 0, 'Each dot scores a point. How many points did this player score?', 'point']
      ]),
    'ten-frame': sequence('Find the full row', 'Count the dots below', 'Count on from five',
      'How can you see the number of lights without counting each one?', 'The five lights above and the three below make eight.', [
        ['1111100000', 5, 0, 'How many dots are on the first board?'],
        ['1111110100', 5, 2, 'How many dots are on the second board?'],
        ['1111111001', 5, 3, 'One dot means one light is on. How many lights are on?', 'lights']
      ]),
    'count-on': sequence('Plan the jumps', 'Land the first jump', 'Finish the jumps',
      'Why does the first jump land on 6?', 'I stand on 5 before jumping. Four jumps land on 6, 7, 8 and 9.', [
        [4, 3], [2, 3, 'You see 2 ducks and 3 more join them. How many ducks now?', 'ducks'], [4, 5, 'A bird finds 4 seeds, then 5 more. How many seeds did it find in all?', 'seeds']
      ]),
    'doubles': sequence('Pair the rows', 'Cover one pair', 'Include both dots again',
      'How many stamps are in each pair?', 'Each of the six pairs uses two stamps. Six pairs make twelve stamps.', [
        [3, 3, 'Two trays hold 3 rolls each. How many rolls in all?', 'rolls'],
        [4, 4, 'Two shelves have 4 books each. How many books in all?', 'books'],
        [6, 6, 'A page has two rows of 6 stamps. How many stamps are on the page?', 'stamps']
      ]),
    'near-doubles': sequence('Find the pairs', 'Double the shorter row', 'Include the single dot',
      'How did you use a double to count the chairs?', 'Six and six make twelve. The seventh chair in the longer row makes thirteen.', [
        [3, 4, 'One row has 3 seats and one has 4. How many seats in all?', 'seats'],
        [5, 4, 'One shelf has 5 cups and one has 4. How many cups in all?', 'cups'],
        [6, 7, 'A table has 6 chairs on one side and 7 on the other. How many chairs in all?', 'chairs']
      ]),
    'make-ten': sequence('Reach ten', 'Find the unused part', 'Add the rest to ten',
      'How did you split the 8 green tiles?', 'One green tile takes 9 to 10. The seven remaining tiles bring it to 17.', [
        [8, 3, false, 'You have 8 blocks and get 3 more. How many blocks now?', 'blocks'],
        [7, 8, false, 'You have 7 white beads and 8 black beads. How many beads in all?', 'beads'], [9, 8, false, 'You have 9 blue tiles and 8 green tiles. How many tiles in all?', 'tiles']
      ]),
    'bridge-ten': sequence('Move back to ten', 'Find the unused part', 'Subtract the rest from ten',
      'How can you tell you used exactly 9 tickets?', 'I used 6 to get to 10 and 3 more to get to 7. Together that is 9.', [
        [11, 6, true], [12, 8, true], [16, 9, true, 'You start with 16 tickets and use 9. How many do you keep?', 'tickets']
      ]),
    'equal-sharing': sequence('Give one to each', 'Find what is left to share', 'Count one share',
      'How do you know every basket got the same share?', 'Each of the four baskets gets three pears. Four threes account for all twelve.', [
        [30, 6, 'share'], [24, 4, 'share', 'Share 24 cards equally among 4 friends. How many cards per friend?', 'cards per friend'],
        [12, 4, 'share', 'Divide 12 pears equally among 4 baskets. How many pears go in each basket?', 'pears per basket']
      ]),
    'equal-groups': sequence('Make one group', 'Make a second group', 'Count all the groups',
      'What does the 4 tell you about the bags?', 'There are four marbles in each bag. Five bags use all twenty marbles.', [
        [24, 6, 'group'], [14, 2, 'group'],
        [20, 4, 'group', 'You pack 20 marbles with 4 in each bag. How many bags do you fill?', 'bags', 'marbles']
      ]),
    'full-groups': sequence('Fill complete groups', 'Find the leftovers', 'Count only full groups',
      'Why can’t the last tile make another row?', 'A row needs five tiles. Four rows use twenty tiles. One tile is left over.', [
        [7, 3, 'full'], [23, 6, 'full'],
        [21, 5, 'full', 'A pattern uses 5 tiles in every row. How many complete rows can you make with 21 tiles?', 'rows', 'tiles']
      ]),
    'enough-space': sequence('Fill complete groups', 'Find the leftovers', 'Make room for all',
      'Why do four cartons fall short?', 'Four cartons hold 24 eggs. Four more eggs need part of a fifth carton.', [
        [9, 4, 'fit'], [12, 2, 'fit'],
        [28, 6, 'fit', 'A carton holds up to 6 eggs. How many cartons do you need for all 28 eggs?', 'cartons', 'eggs']
      ]),
    'equivalent-fractions': sequence('Split one piece', 'Count the new shaded pieces', 'Write the fraction',
      'Which part of the ribbon stayed the same?', 'The length stayed the same. Four sixths cover eight twelfths because each sixth splits in two.', [
        [2, 4, 3], [2, 6, 2], [4, 6, 2, 'You color 4/6 of a ribbon. What fraction of it is colored in twelfths?']
      ]),
    'like-denominators': sequence('Name the piece size', 'Count the pieces that change', 'Keep the unit',
      'What does the 9 in your answer count?', 'Nine equal pieces make a whole meter. Taking three ninths from eight ninths leaves five ninths.', [
        [2, 8, 1, 8, '+'], [5, 6, 1, 6, '−'],
        [8, 9, 3, 9, '−', 'You have 8/9 meter of cord. You cut off 3/9 meter. How much is left in meters?', 'meter']
      ]),
    'unlike-denominators': sequence('Rename the first fraction', 'Rename the second fraction', 'Combine equal pieces',
      'How can you measure both pours with the same size piece?', 'Two fifths make four tenths. One half makes five tenths. Together they fill nine tenths of a cup.', [
        [1, 2, 1, 8, '+'], [1, 4, 1, 3, '+'],
        [2, 5, 1, 2, '+', 'You pour 2/5 cup of milk and 1/2 cup of water into a bowl. How many cups do you pour in all?', 'cup']
      ]),
    'decimal-to-percent': sequence('Count full rows', 'Count single squares', 'Write a percent',
      'What does each digit in 0.41 represent?', 'Four tenths cover 40 squares. One hundredth covers one more. That is 41 out of 100, or 41%.', [
        [23, 'decimal'], [32, 'decimal'], [41, 'decimal', 'A team has completed 0.41 of a race. What percentage has it completed?']
      ]),
    'percent-to-decimal': sequence('Find the tenths', 'Find the hundredths', 'Write the decimal',
      'What does the zero after the point tell you?', 'One square is shaded. There are no full rows, so 1% is 0.01, one hundredth.', [
        [21, 'percent'], [10, 'percent'], [1, 'percent', 'A battery has 1% of its charge left. Write that part as a decimal.']
      ]),
    'fraction-to-percent': sequence('Size one group', 'Count the shaded groups', 'Count out of 100',
      'How does each twentieth change the percent?', 'One twentieth covers five squares out of 100. Six groups of five cover 30 squares, or 30%.', [
        [[7, 10], 'fraction', 'A path is 7/10 paved. What percent is paved?'],
        [[4, 20], 'fraction', 'A wall is 4/20 painted. What percent is painted?'],
        [[6, 20], 'fraction', 'You have read 6/20 of a book. What percentage have you read?']
      ]),
    'combine-and-share': sequence('Put the parts together', 'Find the number of shares', 'Divide the total',
      'How do you know all the cards were shared?', 'There are 15 + 12 = 27 cards. Three teams with nine each use all 27. The time does not change the shares.', [
        ['share', 8, 16, 4, 'Share 8 red and 16 blue pens equally among 4 tables. There are 2 doors. How many pens per table?',
          ['8 red pens', '16 blue pens', '4 tables', '2 doors'], 'pens per table'],
        ['share', 14, 7, 3, 'A shop has 5 shelves. Pack 14 plain and 7 striped socks equally into 3 boxes. How many socks per box?',
          ['5 shelves', '14 plain socks', '7 striped socks', '3 boxes'], 'socks per box', 0],
        ['share', 15, 12, 3, 'Share 15 red and 12 gold cards equally among 3 teams. The game takes 8 minutes. How many cards per team?',
          ['15 red cards', '12 gold cards', '3 teams', '8 minutes'], 'cards per team']
      ]),
    'groups-then-change': sequence('Find the group total', 'Find what was used', 'Take away the change',
      'Why multiply before you subtract?', 'There were five packs of seven, so 35 stickers at first. Using eight leaves 27. The two pages do not change the total.', [
        ['take', 3, 5, 4, 'We have 3 boxes of 5 pears. We sell 4 pears in 2 hours. How many pears are left?',
          ['3 boxes', '5 per box', '4 sold', '2 hours'], 'pears'],
        ['take', 4, 6, 5, 'A club meets at 3. It buys 4 bags of 6 rolls and uses 5 rolls. How many rolls are left?',
          ['3 o’clock', '4 bags', '6 per bag', '5 used'], 'rolls', 0],
        ['take', 5, 7, 8, 'You have 5 packs of 7 stickers. You use 8 stickers on 2 pages. How many stickers are left?',
          ['5 packs', '7 per pack', '8 used', '2 pages'], 'stickers']
      ]),
    'missing-start': sequence('Undo the last change', 'Reverse the first change', 'Check the start',
      'How could you prove the starting number works?', 'Start with 18 beads. Removing 7 gives 11. Adding 4 gives 15, which matches the story.', [
        [[4, -3], 13, 'I added 4 blocks and removed 3. There are now 13 blocks. How many did I start with?', 'blocks'],
        [[7, -2], 19, 'We found 7 shells and gave away 2. Now we have 19 shells. How many did we start with?', 'shells'],
        [[-7, 4], 15, 'You used 7 beads and then bought 4. Now you have 15 beads. How many did you have at first?', 'beads']
      ]),
    'linear-systems-intersect': sequence('Set both y expressions equal', 'Collect x-terms on one side', 'Solve for x and check y',
      'How do you verify your intersection point?', 'Plug x into both equations; both produce the same y value.', [
        [2, 3, 1, 7],
        [3, 0, 1, 6],
        [2, 3, 1, 7, 'Club A costs $2 per week + $3. Club B costs $1 per week + $7. At how many weeks do they cost the same?', 'weeks']
      ]),
    'quadratic-area-factor': sequence('Label the four edge pieces', 'Fill all four inner boxes', 'Combine like x-terms',
      'Why are there four boxes inside (x + a)(x + b)?', 'Each term of the first binomial multiplies both terms of the second binomial.', [
        [2, 4, 'const'],
        [3, 5, 'mid'],
        [2, 6, 'const', 'Expand the area of a (x + 2) by (x + 6) frame. What is the constant corner area?', '']
      ]),
    'data-center-outlier': sequence('Sort least to greatest', 'Find the middle rank', 'Compare Median and Mean',
      'Why does sorting come before picking the middle?', 'Without sorting, the middle position is arbitrary and does not split the data in half.', [
        [[16, 4, 12, 6, 8], 'median'],
        [[7, 9, 11, 13], 'mean'],
        [[14, 4, 10, 6, 8], 'median', 'Five scores are 14, 4, 10, 6, 8. What is the median score?', 'points']
      ])
  };

  function buildCompletion(item) {
    if (!item) return null;
    var work = Array.isArray(item.work) ? item.work : [];
    return {
      itemId: item.id,
      prompt: item.prompt,
      answer: String(item.answer),
      unit: item.unit || '',
      givenSteps: work.map(function (w, i) {
        return { label: i === 0 ? 'Step A' : 'Step B', question: w.question, model: w.model };
      }),
      blankPrompt: item.finish || 'Complete the final step to find the answer.',
      hint: item.hint || '',
      explanation: item.explanation || '',
      stage: 'working'
    };
  }

  var buildersById = Object.create(null);

  function lesson(category, id, title, goal, examples, build) {
    buildersById[id] = build;
    function make(args, index) {
      var item = build.apply(null, args);
      item.id = id + '-' + (typeof index === 'string' ? index : index + 1);
      item.answer = String(item.answer);
      if (item.step && Number.isInteger(index) && (routines.length + index + Math.floor(index / 2)) % 2) item.step.choices.reverse();
      if (item.step && item.step.match === item.answer) item.step.match = '';
      drawings[item.id] = item.draw;
      delete item.draw;
      return item;
    }
    // Preserve the original question numbers in saved results and lesson links.
    var endReview = examples.length + reviews[id].length;
    var series = examples.concat(reviews[id], extraPractice[id]).map(make);
    var check = reasoning[id];
    var contrast = comparisons[id];
    if ((routines.length + Math.floor(routines.length / 2)) % 2) contrast.predict.choices.reverse();
    var practice = stepPractice[id];
    var studio = studioForRoutine(id);
    routines.push({ category: categories[category], id: id, title: title, goal: goal, when: whenToTeach[id],
      studioHref: studio.href, studioLabel: studio.label,
      completion: buildCompletion(series[1]),
      practice: { names: practice.names, ask: practice.ask, listen: practice.listen,
        items: practice.examples.map(function (args, i) { return make(args, 'step-' + (i + 1)); }) },
      rounds: rounds[id].map(function (args, i) { return make(args, i + 14); }),
      compare: { items: contrast.args.map(function (args, i) {
          var item = make(args, series.length + i);
          item.problemLetter = 'ABCD'[i];
          return item;
        }),
        predict: contrast.predict, explain: contrast.explain },
      reason: { item: make(check.args, 'reason'), lines: check.lines, verdict: check.verdict,
        cue: check.cue, why: check.why, ask: check.ask, reply: reasonReplies[id] },
      warmup: { prompt: warmups[id][0], answer: String(warmups[id][1]), model: warmups[id][2] },
      explain: { question: explanations[id][0], listen: explanations[id][1] },
      items: series.slice(0, examples.length), review: series.slice(examples.length, endReview), extra: series.slice(endReview) });
  }

  var freshDrawings = Object.create(null);
  var freshDrawingOrder = [];
  function registerFreshDrawing(id, fn) {
    if (!Object.prototype.hasOwnProperty.call(freshDrawings, id)) {
      freshDrawingOrder.push(id);
      if (freshDrawingOrder.length > 240) {
        var drop = freshDrawingOrder.shift();
        delete freshDrawings[drop];
      }
    }
    freshDrawings[id] = fn;
  }

  // Look up an immutable drawing by ID. Never interpolate values supplied by a caller.
  function visual(item, stage) {
    var id = item && typeof item.id === 'string' ? item.id : '';
    var draw = id && (Object.prototype.hasOwnProperty.call(drawings, id)
      ? drawings[id]
      : (Object.prototype.hasOwnProperty.call(freshDrawings, id) ? freshDrawings[id] : null));
    if (!draw) return '';
    // After the student constructs the first quantity, keep the final result covered.
    if (stage === 'working') return draw(false, false, 1, true);
    return draw(stage === 'model', stage === 'hint', stage === 'first' ? 1 : stage === 'second' ? 2 : 0);
  }

  var ink = '#183b42', teal = '#07665b', blue = '#1d498b', mint = '#9ce1c9', white = '#ffffff';
  function escape(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function svg(h, label, parts) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 ' + h + '" role="img" aria-label="' + escape(label) +
      '" focusable="false" font-family="system-ui, sans-serif"><rect width="480" height="' + h + '" rx="10" fill="white"/>' + parts + '</svg>';
  }
  function box(x, y, w, h, fill, dashed) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" fill="' + (fill || white) + '" stroke="' + ink + '" stroke-width="2"' + (dashed ? ' stroke-dasharray="5 4"' : '') + '/>';
  }
  function line(x1, y1, x2, y2, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
      '" stroke="' + ink + '" stroke-width="2"' + (dashed ? ' stroke-dasharray="4 3"' : '') + '/>';
  }
  function dot(x, y, r, ring) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (ring ? white : teal) +
      '" stroke="' + (ring ? blue : teal) + '" stroke-width="3"/>';
  }
  function label(x, y, text, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (size || 19) +
      '" font-weight="700" fill="' + ink + '">' + escape(text) + '</text>';
  }

  // One decision before solving. A matched response can prompt a more precise
  // cue, but it is never taken as proof of what the learner was thinking.
  function focusStep(question, right, other, why, match, cue) {
    return { question: question, answer: String(right), choices: [String(right), String(other)],
      why: why, match: match == null ? '' : String(match), cue: cue || '' };
  }

  // Two quantities the learner can construct before finishing the problem.
  // Only the questions go on the blank strips. A cue precedes a worked step.
  function part(question, answer, cue, model) {
    return { question: question, answer: String(answer), cue: cue, model: model };
  }

  function frame(pattern, first, second, prompt, unit) {
    var ten = pattern.length === 10;
    var count = first + second;
    var equation = first + ' + ' + second + ' = ' + count;
    var scan = ten ? 'I see a full row of five.' : 'I see ' + first + ' on the left of the divider.';
    return {
      prompt: prompt, answer: count, unit: unit || 'dots',
      build: { kind: 'frame', pattern: pattern },
      work: [
        part(ten ? 'How many dots are in the top row?' : 'How many dots are left of the divider?', first,
          ten ? 'Point to each dot across the top. Stop at the end of that row.' : 'Cover the three spaces on the right. Count the dots you can see.',
          scan),
        part(ten ? 'How many dots are in the bottom row?' : 'How many dots are right of the divider?', second,
          ten ? 'Cover the top row. Skip empty spaces in the bottom row.' : 'Cover the two spaces on the left. Skip any blank spaces on the right.',
          'I see ' + second + ' more ' + (ten ? 'in the bottom row.' : 'on the right.'))
      ],
      finish: 'Put the two groups together. How many dots are there in all?',
      step: ten
        ? focusStep('How many dots fill the top row?', 5, 10, 'One complete row is a group of five. Now look below it.',
          10, 'A frame has ten spaces. Count the dots in the spaces that are filled.')
        : focusStep('In a frame with some empty spaces, which spaces count?', 'Only filled spaces', 'Every space', 'Each filled space counts once. Skip the blank spaces.',
          count === 5 ? 4 : 5, count === 5 ? 'Check both ends of the frame for a dot you may have missed.' :
            'Check for blank spaces. They hold no dots.'),
      steps: [
        scan,
        'I see ' + second + ' more ' + (ten ? 'in the next row.' : 'on the right.'),
        'I put the two groups together. ' + equation + '.'
      ],
      hint: ten ? 'Look for a full row. What do you see below it?' : 'Look at one side of the divider, then the other.',
      misconception: 'Counting every space, even the empty ones.',
      correction: 'Point to each filled space. Leave the empty spaces out. ' + equation + '.',
      explanation: 'Two groups make the whole set. ' + equation + '.',
      draw: function (model, hint, step) {
        var parts = '', words = [], height = ten ? 120 : 60;
        for (var i = 0; i < pattern.length; i++) {
          var x = 90 + (i % 5) * 60, y = 12 + Math.floor(i / 5) * 60;
          var groupTwo = i >= (ten ? 5 : 2);
          var full = pattern.charAt(i) === '1';
          parts += box(x, y, 60, 60, (hint || model || step) && !groupTwo ? '#e2f5ee' : white);
          if (full) parts += dot(x + 30, y + 30, 18, (model || step === 2) && groupTwo);
          words.push(full ? 'dot' : 'empty');
        }
        if (!ten) parts += '<rect x="207" y="9" width="6" height="66" fill="' + ink + '"/>';
        var alt = ten ? 'Ten-frame. Top row ' + words.slice(0, 5).join(', ') + '. Bottom row ' + words.slice(5).join(', ') :
          'Five-frame. ' + words.slice(0, 2).join(', ') + '. Divider. ' + words.slice(2).join(', ');
        var firstGroup = !second ? (ten ? 'All the dots are in the top row' : 'All the dots are on the left') :
          first ? 'I see ' + first + ' in the first group' : 'The left side has no dots';
        var note = model ? equation : step === 1 ? firstGroup :
          step === 2 ? first + ' + ' + second + ' = ?' : '';
        if (note) parts += label(240, height + 42, note, 23);
        return svg(height + (note ? 55 : 24), alt + '.' + (note ? ' ' + note : ''), parts);
      }
    };
  }

  lesson(0, 'five-frame', 'See small groups in a five-frame', 'Recognize dot patterns without counting one by one.', [
    ['11010', 2, 1, 'How many dots are in this five-frame?'],
    ['10111', 1, 3, 'Look at both sides of the divider. How many dots in all?'],
    ['01010', 1, 1, 'How many dots do you see at a glance?'],
    ['11111', 2, 3, 'Each dot on this game card earns a point. How many points did you earn?', 'points']
  ], frame);
  lesson(0, 'ten-frame', 'See five and some more', 'Use a full row as a group of five.', [
    ['1111111000', 5, 2, 'How many dots are in this ten-frame?'],
    ['1111101110', 5, 3, 'Look at both rows. How many dots in all?'],
    ['1111100100', 5, 1, 'How many dots can you see without counting one by one?'],
    ['1111111011', 5, 4, 'Each dot shows a seat taken on a bus. How many seats are taken?', 'seats']
  ], frame);

  function jumps(start, moves, model, hint, step, bridgeTen) {
    function at(n) { return 30 + n * 21; }
    var x = at(start), parts = line(30, 85, 450, 85);
    var alt = 'Number line from 0 to 20. Start at ' + start + '.';
    for (var i = 0; i <= 20; i++) {
      parts += line(at(i), 78, at(i), 92);
      if (i === 0 || i === 10 || i === 20 || i === start) parts += label(at(i), 113, i, 16);
    }
    parts += dot(x, 85, 6);
    if (hint) {
      parts += label(240, 42, moves[0] < 0 ? 'Move left' : 'Move right');
      alt += moves[0] < 0 ? ' Move left.' : ' Move right.';
    }
    if (step && !bridgeTen) {
      var direction = step === 1 ? 'Start at ' + start : 'Count ' + moves.length + ' jumps';
      parts += label(240, 25, direction, 17);
      alt += ' ' + direction + '.';
    }
    if (step === 2 && bridgeTen) {
      var split = Math.abs(moves[0] + moves[1]) + ' = ' + Math.abs(moves[0]) + ' + ' + Math.abs(moves[1]);
      parts += label(240, 146, split, 20);
      alt += ' Split the distance. ' + split + '.';
    }
    if (model || (step && bridgeTen) || step === 2) {
      var position = start;
      var visibleMoves = step && bridgeTen ? moves.slice(0, 1) : moves;
      visibleMoves.forEach(function (change) {
        position += change;
        var next = at(position), moveLabel = (change < 0 ? '−' : '+') + Math.abs(change);
        parts += '<path d="M ' + x + ' 73 Q ' + ((x + next) / 2) + ' 9 ' + next + ' 73" stroke="' + blue + '" fill="none" stroke-width="3"/>';
        parts += '<path d="M ' + next + ' 76 l ' + (change < 0 ? -1 : -9) + ' -10 h 10 Z" fill="' + blue + '"/>';
        if (model || bridgeTen) parts += label((x + next) / 2, 31, moveLabel, 15);
        parts += dot(next, 85, 5, true);
        if (position !== 10 && position !== 20) parts += label(next, 113, position, 16);
        alt += ' ' + moveLabel + ' lands on ' + position + '.';
        x = next;
      });
    }
    return svg(step === 2 && bridgeTen ? 156 : 128, alt, parts);
  }

  function countOn(a, b, context, unit) {
    var start = Math.max(a, b), n = Math.min(a, b), sum = a + b;
    var moves = [], spoken = [];
    for (var i = 1; i <= n; i++) { moves.push(1); spoken.push(start + i); }
    return {
      prompt: context || 'What is ' + a + ' + ' + b + '?', answer: sum, unit: unit,
      build: { kind: 'line', start: start, distance: n, ones: true },
      work: [
        part('Start on the larger number. How many jumps will you take?', n,
          'The larger number tells where to stand. The smaller number tells how many spaces to move.',
          'I start at ' + start + ' and plan ' + n + ' jumps to the right.'),
        part('What number do you land on after just one jump?', start + 1,
          'Point to the start, then move one tick to the right before saying a number.',
          'I move from ' + start + ' to ' + (start + 1) + '. That is jump one.')
      ],
      finish: 'Finish the jumps. Count the first jump only once.',
      step: focusStep('You start at ' + start + '. Where does the first jump land?', start + 1, start,
        'Stand on ' + start + ' before you start counting. The first jump takes you to ' + (start + 1) + '.',
        sum - 1, 'Count each jump once. The dot you started on is still step zero.'),
      steps: [
        'I start at ' + start + ', the larger number.',
        'I take ' + n + ' steps to the right. I say ' + spoken.join(', ') + '.',
        'I land on ' + sum + ', so ' + a + ' + ' + b + ' = ' + sum + '.'
      ],
      hint: 'Say the next number as you take your first step.',
      misconception: 'Counting the starting number as the first step.',
      correction: 'Stand on ' + start + '. The first step lands on ' + (start + 1) + '. Take ' + n + ' steps in all.',
      explanation: 'Adding ' + n + ' moves us from ' + start + ' to ' + sum + '.',
      draw: function (model, hint, step) { return jumps(start, moves, model, hint, step, false); }
    };
  }

  function doubles(a, b, context, unit) {
    var small = Math.min(a, b), pair = 2 * small, sum = a + b, extra = a !== b;
    var equation = small + ' + ' + small + ' = ' + pair;
    return {
      prompt: context || 'What is ' + a + ' + ' + b + '?', answer: sum, unit: unit,
      build: { kind: 'pairs', top: a, bottom: b },
      work: [
        part('How many pairs can you make with one dot from each row?', small,
          'Draw a line from each top dot to the one underneath. Count the lines.',
          'I can match ' + small + ' pairs. Each has two dots.'),
        extra ? part('How many dots have a partner?', pair,
          'Touch the pairs one at a time. Count by twos and skip any dot on its own.',
          'Counting only the pairs gives ' + equation + '.') :
          part('Cover one pair. How many dots can you still see?', pair - 2,
            'Hide the last column. Count the other pairs by twos.',
            'I see ' + (small - 1) + (small === 2 ? ' pair' : ' pairs') + ' with ' + (pair - 2) + ' dots.')
      ],
      finish: extra ? 'Include the dot without a partner. Find the total.' : 'Uncover the last pair. Include both of its dots in the total.',
      step: extra
        ? focusStep('After you match the pairs, how many dots are left unpaired?', 1, 0,
          'One row is longer by one dot. Use the double, then include that dot.', pair,
          'That is the double. Look at the end of the longer row for a dot without a partner.')
        : focusStep('How many dots are in each pair?', 2, 1, 'Each pair has a top dot and a bottom dot.',
          small, 'That is the number of pairs. Find the number of dots in all the pairs.'),
      steps: [
        'I line up a row of ' + a + ' with a row of ' + b + '.',
        'I see ' + small + ' pairs. ' + equation + '.',
        extra ? 'One more dot makes ' + pair + ' + 1 = ' + sum + '.' : 'All the dots are paired. The total is ' + sum + '.'
      ],
      hint: 'Match the rows in pairs. Is any dot left over?',
      misconception: extra ? 'Stopping at the double.' : 'Counting the pairs instead of the dots.',
      correction: extra ? 'Circle the unmatched dot. Add it to ' + pair + ' to make ' + sum + '.' :
        'Each of the ' + small + ' pairs has two dots. Count by twos to reach ' + sum + '.',
      explanation: equation + '.' + (extra ? ' One extra dot makes ' + sum + '.' : ' Both rows are the same length.'),
      draw: function (model, hint, step, working) {
        var gap = Math.min(46, 432 / (Math.max(a, b) - 1));
        var half = (gap - 8) / 2;
        var parts = '', x = 240 - (Math.max(a, b) - 1) * gap / 2;
        for (var i = 0; i < Math.max(a, b); i++, x += gap) {
          if (working && !extra && i === small - 1) {
            parts += box(x - half, 8, 2 * half, 83, white, true) + label(x, 57, '?');
            continue;
          }
          if ((model || hint || step === 2 || working) && i < small) parts += box(x - half, 8, 2 * half, 83, '#e2f5ee');
          if (i < a) parts += dot(x, 29, 12, model && i >= small);
          if (i < b) parts += dot(x, 70, 12, model && i >= small);
        }
        var note = working ? (extra ? 'Count only the pairs' : 'One pair is covered') :
          model ? equation + (extra ? ' → ' + pair + ' + 1 = ' + sum : '') :
          step === 1 ? a + ' on top, ' + b + ' below' : step === 2 ? small + ' pairs' : '';
        if (note) parts += label(240, 120, note);
        return svg(note ? 135 : 100, 'Two rows of dots, ' + a + ' above ' + b + '.' + (note ? ' ' + note : ''), parts);
      }
    };
  }

  function bridge(a, b, subtract, context, unit) {
    var first = Math.abs(10 - a), rest = b - first, sign = subtract ? ' − ' : ' + ';
    var answer = subtract ? a - b : a + b;
    var toTen = a + sign + first + ' = 10', finish = '10' + sign + rest + ' = ' + answer;
    return {
      prompt: context || 'What is ' + a + sign + b + '?', answer: answer, unit: unit,
      build: { kind: 'line', start: a, distance: subtract ? -b : b },
      work: [
        part('Start at ' + a + '. How many spaces take you to 10?', first,
          'Count the gaps between ' + a + ' and 10. The start counts as zero spaces.',
          'The first jump uses ' + first + (first === 1 ? ' space. ' : ' spaces. ') + toTen + '.'),
        part('You need ' + b + ' spaces in all. How many are left for the second jump?', rest,
          'Take the length of the first jump away from ' + b + '.',
          'I split the distance. ' + b + ' = ' + first + ' + ' + rest + '. I have ' + rest + ' more to go.')
      ],
      finish: 'Start the second jump at 10 and move ' + (subtract ? 'left.' : 'right.') + ' Where do you land?',
      step: focusStep('From ' + a + ', how many spaces take you to ten?', first, b,
        toTen + '. You have used part of ' + b + '. Find how much is left for the next jump.',
        subtract ? 10 - b : 10 + b, 'Check the second jump. Some of the ' + b + ' spaces already took you to ten.'),
      steps: [
        'I want to reach ten. ' + toTen + '.',
        'I split ' + b + ' into ' + first + ' and ' + rest + '. I already used ' + first + '.',
        'I move ' + rest + ' more to the ' + (subtract ? 'left' : 'right') + '. ' + finish + '.'
      ],
      hint: 'How far is the start from ten? Split the second number into that part and the rest.',
      misconception: 'Using the whole second number again after the first jump.',
      correction: 'The two jumps together cover ' + b + ' spaces. The first uses ' + first + ', leaving ' + rest + ' more.',
      explanation: toTen + '. Then ' + finish + '.',
      draw: function (model, hint, step) { return jumps(a, subtract ? [-first, -rest] : [first, rest], model, hint, step, true); }
    };
  }

  lesson(1, 'count-on', 'Count on', 'Start with the larger number and count each jump once.', [
    [6, 2], [3, 6], [9, 2], [3, 9, 'I have 3 red blocks and 9 blue blocks. How many blocks in all?', 'blocks']
  ], countOn);
  lesson(1, 'doubles', 'Build doubles', 'Pair two equal rows to find a sum.', [
    [3, 3], [5, 5], [6, 6], [8, 8, 'Two teams have 8 players each. How many players in all?', 'players']
  ], doubles);
  lesson(1, 'near-doubles', 'Use a near double', 'Find the smaller double and add the extra one.', [
    [5, 6], [8, 7], [6, 7], [9, 8, 'One shelf holds 9 books and another holds 8. How many in all?', 'books']
  ], doubles);
  lesson(1, 'make-ten', 'Make ten to add', 'Split an addend to reach ten, then add the rest.', [
    [8, 5], [6, 8], [9, 7], [7, 5, false, 'A tray has 7 cups. You add 5 more. How many cups are there now?', 'cups']
  ], bridge);
  lesson(1, 'bridge-ten', 'Subtract through ten', 'Reach ten in one jump, then subtract the rest.', [
    [13, 5, true], [14, 8, true], [15, 6, true], [12, 7, true, 'There were 12 pears. We ate 7. How many are left?', 'pears']
  ], bridge);

  function groupedDots(total, size, share, model, hint, step) {
    var perGroup = share ? total / size : size;
    var groups = Math.floor(total / perGroup), left = total % perGroup;
    var parts = '', i;
    if (!model && step !== 2) {
      for (i = 0; i < total; i++) {
        parts += dot(78 + (i % 10) * 36, 20 + Math.floor(i / 10) * 32, 10);
      }
      var y = Math.ceil(total / 10) * 32 + 8;
      if (hint || step === 1) {
        var trays = share ? size : 1;
        for (i = 0; i < trays; i++) parts += box(240 - trays * 36 + i * 72 + 4, y, 64, 38, white, true);
        if (!share) parts += label(240, y + 26, size, 18);
      }
      var support = share ? size + ' blank groups.' : 'A group fits ' + size + '.';
      return svg(y + (hint || step === 1 ? 55 : 2), total + ' loose counters.' + (hint || step === 1 ? ' ' + support : ''), parts);
    }
    var n = groups + (left ? 1 : 0), origin = 240 - n * 33;
    for (i = 0; i < n; i++) {
      var x = origin + i * 66, count = i < groups ? perGroup : left;
      parts += box(x + 2, 10, 62, 88, i < groups ? '#e2f5ee' : white, i >= groups);
      for (var j = 0; j < count; j++) parts += dot(x + 20 + 26 * (j % 2), 27 + 26 * Math.floor(j / 2), 8, i >= groups);
      parts += label(x + 33, 121, count);
    }
    var check = groups + ' × ' + perGroup + (left ? ' + ' + left : '') + ' = ' + total;
    if (model) parts += label(240, 154, check, 21);
    return svg(model ? 168 : 131, groups + ' full groups of ' + perGroup + ' with ' + left + ' left over.' + (model ? ' ' + check : ''), parts);
  }

  function partialGroups(total, size, mode) {
    var share = mode === 'share', single = mode === 'group';
    var used = share || single ? size : total - total % size;
    var groups = share ? size : used / size;
    var width = share ? 1 : size;
    var parts = '', i;
    for (i = 0; i < groups; i++) {
      var x = 240 - 33 * groups + i * 66;
      parts += box(x + 2, 8, 62, 88, '#e2f5ee');
      for (var j = 0; j < width; j++) {
        parts += dot(x + (share ? 33 : 20 + 26 * (j % 2)), 26 + 26 * Math.floor(j / 2), 8);
      }
    }
    var loose = [];
    for (i = 0; i < total - used; i++) {
      parts += dot(78 + (i % 10) * 36, 120 + Math.floor(i / 10) * 30, 9, true);
      loose.push('dot');
    }
    var note = share ? 'One in each of ' + size + ' shares.' : single ? 'One group of ' + size + '.' : used + ' in full groups of ' + size + '.';
    return svg(104 + Math.ceil((total - used) / 10) * 30,
      total + ' counters. ' + note + ' Loose counters. ' + (loose.join(', ') || 'None') + '.', parts);
  }

  function divide(total, size, mode, story, unit, contents) {
    var share = mode === 'share', roundUp = mode === 'fit';
    var q = Math.floor(total / size), r = total % size;
    var check = (share ? size + ' × ' + q : q + ' × ' + size) + ' = ' + (total - r);
    var prompt = share ? 'Share ' + total + ' counters equally among ' + size + ' children. How many does each child get?' :
      'Put ' + total + ' counters into groups of ' + size + '. How many groups can you make?';
    if (mode === 'full') prompt = 'Use ' + total + ' beads to make bracelets with ' + size + ' beads each. How many complete bracelets can you make?';
    if (roundUp) prompt = 'Each car holds up to ' + size + ' riders. What is the fewest cars needed for ' + total + ' riders?';
    var result = q + (roundUp && r ? 1 : 0);
    var step;
    if (share || mode === 'group') {
      var known = share ? 'Number of groups' : 'Items in each group';
      var find = share ? 'Items in each group' : 'Number of groups';
      step = focusStep('What does the ' + size + ' tell you?', known, find,
        share ? 'Set out ' + size + ' groups. Share the items and count what goes in one group.' :
          'Put ' + size + ' in each group. Now count the groups you made.',
        size, 'You found the number in the question. Decide what that number tells you and what is still missing.');
    } else {
      step = focusStep('What do you need to find?', roundUp ? 'Room for everyone or everything' : 'Only complete groups',
        roundUp ? 'Only complete groups' : 'Room for everyone or everything',
        roundUp ? 'Make full groups. Add one more group only if something still needs space.' :
          'Count only the groups that have all ' + size + ' items. Set aside any leftovers.',
        r && roundUp ? q : q + 1, !r ? 'Check for leftovers before adding another group.' :
          roundUp ? 'Those full groups leave some without space. Where could the rest go?' :
            'Look at the last group. Does it have all ' + size + ' items?');
    }
    var reason = share ? 'There are ' + q + ' in each of ' + size + ' equal shares.' :
      'There are ' + q + ' groups of ' + size + '.';
    if (r) {
      reason = roundUp ? 'We still need space for ' + r + ' more. Use ' + result + ' groups in all.' :
        'Only ' + q + ' groups are full. ' + r + ' left over cannot fill another group.';
    } else if (roundUp || mode === 'full') {
      reason = 'All ' + total + ' fit in ' + q + ' full groups. No extra group is needed.';
    }
    var work, finish;
    if (share) {
      work = [
        part('Give one to each group. How many items did you use in that round?', size,
          'Draw a space for each share. Put one dot in every space. Count those dots.',
          'One in each of ' + size + ' groups uses ' + size + ' items.'),
        part('How many items still need to be shared after that round?', total - size,
          'Set aside the items you already gave out. Count what is still in the pile.',
          'I still have ' + total + ' − ' + size + ' = ' + (total - size) + ' to share.')
      ];
      finish = 'Keep dealing one to each group. Include that first round when you count one share.';
    } else if (mode === 'group') {
      work = [
        part('Make one full group. How many items are still loose?', total - size,
          'Circle only the first ' + size + ' items. Count what is outside the circle.',
          'I set aside one group. ' + total + ' − ' + size + ' = ' + (total - size) + ' items left.'),
        part('Make a second full group. How many items are still loose now?', total - 2 * size,
          'Start with the loose items. Take out another group of ' + size + '.',
          'I set aside another group. ' + (total - size) + ' − ' + size + ' = ' + (total - 2 * size) + ' items left.')
      ];
      finish = 'Group any loose items. Count all the circles, including the first two.';
    } else {
      work = [
        part('How many fit in the full groups altogether?', total - r,
          'Count by ' + size + 's. Stop at the last number you can reach without passing ' + total + '.',
          'I count by ' + size + 's up to ' + (total - r) + '. Another full group would go past ' + total + '.'),
        part('How many are left after you fill those groups?', r,
          'Subtract the amount in the full groups from ' + total + '. If they all fit, write 0.',
          'I check for leftovers. ' + total + ' − ' + (total - r) + ' = ' + r + '.')
      ];
      finish = roundUp ? 'Count the full groups. Do any leftovers need another group?' :
        'Count only the groups with all ' + size + ' items.';
    }
    return {
      prompt: story || prompt, answer: result,
      contents: contents || (share && unit ? unit.split(' per ')[0] : roundUp ? 'riders' : mode === 'full' ? 'beads' : 'counters'),
      build: { kind: 'groups', total: total, size: size, mode: mode },
      step: step,
      work: work, finish: finish,
      unit: unit || (share ? 'counters per child' : roundUp ? 'cars' : mode === 'full' ? 'bracelets' : 'groups'),
      steps: [
        share ? 'I set out ' + size + ' empty groups. I give each group one at a time.' :
          'I take ' + size + ' at a time from ' + total + '. I count each full group.',
        share ? 'Each gets ' + q + '. My check is ' + check + '.' :
          'I can make ' + q + ' full groups. ' + check + '.' + (r ? ' That leaves ' + r + '.' : ''),
        r || roundUp || mode === 'full' ? reason : 'I used all ' + total + '. ' + total + ' ÷ ' + size + ' = ' + q + '.'
      ],
      hint: share ? 'Set out a space for each share. Deal one at a time until all are used.' :
        r ? 'Make full groups. What does the question ask you to do with any left over?' :
          'Circle one group of the given size at a time. Count your circles.',
      misconception: share ? 'Giving the number of groups as the size of each share.' :
        roundUp ? (r ? 'Leaving some items or people without space.' : 'Adding another group even when everything fits.') :
          r ? 'Counting an incomplete group as full.' : 'Giving the group size instead of counting groups.',
      correction: share ? 'Point to just one share. Count the ' + q + ' inside it. Each share has that many.' :
        r || roundUp ? 'Check the remainder. ' + reason : 'The ' + size + ' tells how many go inside each group. Count the ' + q + ' groups.',
      explanation: r ? q + ' × ' + size + ' + ' + r + ' = ' + total + '. ' + reason : check + '. ' + reason,
      draw: function (model, hint, step, working) {
        return working ? partialGroups(total, size, mode) : groupedDots(total, size, share, model, hint, step);
      }
    };
  }

  lesson(2, 'equal-sharing', 'Share equally', 'Use a known number of groups to find the size of each share.', [
    [12, 3, 'share'], [15, 5, 'share'], [20, 4, 'share'], [12, 6, 'share', 'A baker spreads 12 rolls equally over 6 plates. How many on each plate?', 'rolls per plate']
  ], divide);
  lesson(2, 'equal-groups', 'Count equal groups', 'Use a known group size to find how many groups there are.', [
    [12, 3, 'group'], [18, 6, 'group'], [20, 4, 'group'], [12, 2, 'group', 'A gardener plants 12 seeds in pairs. How many pairs are there?', 'pairs', 'seeds']
  ], divide);
  lesson(2, 'full-groups', 'Count only complete groups', 'Explain why leftover items cannot fill another group.', [
    [14, 4, 'full'], [12, 5, 'full'], [19, 3, 'full'], [23, 5, 'full', 'We have 23 players. How many full teams of 5 can play?', 'teams', 'players']
  ], divide);
  lesson(2, 'enough-space', 'Make room for everyone', 'Use an extra group when the remainder still needs space.', [
    [18, 5, 'fit'], [11, 5, 'fit'], [22, 4, 'fit'], [19, 4, 'fit', 'A box holds at most 4 mugs. How many boxes do you need to pack all 19 mugs?', 'boxes', 'mugs']
  ], divide);

  function fraction(n, d) { return n + '/' + d; }
  function strip(y, n, d, parts, title) {
    var output = label(40, y + 23, title), i;
    for (i = 0; i < d; i++) output += box(78 + i * 384 / d, y, 384 / d, 34, i < n ? mint : white);
    for (i = 1; i < parts; i++) {
      var x = 78 + i * 384 / parts;
      if ((i * d) % parts) output += line(x, y, x, y + 34, true);
    }
    return output;
  }

  function equivalent(n, d, times, context) {
    var given = fraction(n, d), target = d * times, equivalentPart = n * times, result = fraction(equivalentPart, target);
    return {
      prompt: context || 'Write a fraction equal to ' + given + ' with denominator ' + target + '.',
      build: { kind: 'bars', parts: target, bars: [[n, d]] },
      answer: result,
      work: [
        part('How many small pieces fit in one of the ' + d + ' original pieces?', times,
          'Share the ' + target + ' new pieces equally across the ' + d + ' old pieces.',
          'Each old piece splits into ' + times + ' parts because ' + d + ' × ' + times + ' = ' + target + '.'),
        part('How many small pieces cover the original shaded length?', equivalentPart,
          'Find the number of small pieces in one old piece. Count that many for every shaded piece.',
          'I split the shaded pieces too. ' + n + ' × ' + times + ' = ' + equivalentPart + ' small pieces are shaded.')
      ],
      finish: 'Write the shaded count over the number of small pieces in the whole strip.',
      step: focusStep('How many new pieces fit inside one old piece?', times, target,
        d + ' × ' + times + ' = ' + target + '. Split each shaded piece the same way.',
        fraction(n, target), 'The pieces got smaller. Check how the number of shaded pieces must change.'),
      steps: [
        'Both strips are one whole. I split each of the ' + d + ' pieces into ' + times + ' equal parts.',
        'I now have ' + target + ' pieces. Each shaded piece also splits into ' + times + '.',
        n + ' × ' + times + ' = ' + equivalentPart + ', so ' + given + ' = ' + result + '.'
      ],
      hint: 'Line up the strips. How many new pieces fit in one old piece?',
      misconception: 'Changing the denominator while leaving the numerator unchanged.',
      correction: 'Split the shaded parts too. Multiply both numbers by ' + times + '.',
      explanation: given + ' and ' + result + ' cover the same length of the same whole.',
      draw: function (model, hint, step) {
        var parts = strip(12, n, d, model || hint || step ? target : d, given) +
          strip(62, model || step === 2 ? equivalentPart : 0, target, target, model ? result : '?/' + target);
        return svg(108, 'Equal wholes. Top strip shows ' + given + '. Bottom strip ' +
          (model ? 'shows ' + result : step === 2 ? 'has ' + target + ' pieces with the same length shaded' : 'has ' + target + ' blank parts') + '.', parts);
      }
    };
  }

  function combineFractions(a, b, c, d, sign, context, unit) {
    var common = b;
    while (common % d) common += b;
    var m = a * (common / b), n = c * (common / d), left = fraction(a, b), right = fraction(c, d);
    var difference = sign === '−', result = difference ? m - n : m + n;
    var answer = fraction(result, common), join = ' ' + sign + ' ';
    var equation = fraction(m, common) + join + fraction(n, common) + ' = ' + answer;
    // Keep the units visible in the strip model and connect the answer to
    // its simplest form when a learner may have written it another way.
    var divisor = result;
    while (divisor > 1 && (result % divisor || common % divisor)) divisor--;
    var reduced = divisor > 1 ? ' This is also ' + fraction(result / divisor, common / divisor) + '.' : '';
    var pieces = b === d ? 'I see ' + a + ' shaded parts in the top strip and ' + c + ' in the next strip.' :
      'I rename the pieces. ' + (b !== common ? left + ' = ' + fraction(m, common) + '.' : '') +
        (b !== common && d !== common ? ' ' : '') + (d !== common ? right + ' = ' + fraction(n, common) + '.' : '');
    function rename(given, count, denominator, renamed) {
      return part('Each whole has ' + common + ' equal parts. How many of them make ' + given + '?', renamed,
        denominator === common ? 'The pieces already match. Count the shaded pieces in this strip.' :
          'Find how many small parts fit in one piece of size 1/' + denominator + '. Count that many for each shaded piece.',
        denominator === common ? given + ' already uses these parts. I count ' + count + ' shaded.' :
          'Each old piece holds ' + (common / denominator) + ' new ones. ' + given + ' = ' + fraction(renamed, common) + '.');
    }
    return {
      prompt: context || 'What is ' + left + join + right + '?', answer: answer, unit: unit,
      build: { kind: 'bars', parts: common, bars: [[a, b], [c, d]], subtract: difference },
      work: b === d ? [
        part('How many equal pieces make one whole strip?', common,
          'Use just one strip. Count every piece, including unshaded ones.',
          'Each whole has ' + common + ' equal pieces. Both strips use the same size.'),
        part('How many shaded pieces does the second strip tell you to ' + (difference ? 'take away?' : 'add?'), c,
          'Read the top number of the second fraction. Check it against the shaded pieces.',
          'I ' + (difference ? 'take away ' : 'add ') + c + (c === 1 ? ' piece' : ' pieces') + ' of size 1/' + common + '.')
      ] : [rename(left, a, b, m), rename(right, c, d, n)],
      finish: (difference ? 'Subtract the second count from the first.' : 'Add the two counts.') + ' Keep the same piece size.',
      step: b === d
        ? focusStep('Which number names the size of the pieces?', 'Denominator', 'Numerator',
          'The bottom number tells how many equal parts make a whole. The top number counts those parts.',
          fraction(result, b + d), 'The strips already have equal parts. Keep the same denominator as you combine the counts.')
        : focusStep('What is the smallest denominator that works for both strips?', common, b + d,
          common + ' is a multiple of both ' + b + ' and ' + d + '. Rename each shaded length in that unit.',
          fraction(difference ? a - c : a + c, b + d), 'Check the piece sizes first. Adding the bottom numbers does not give both strips equal parts.'),
      steps: [
        b === d ? 'Both denominators are ' + common + '. I keep that unit.' :
          'I need a number that both ' + b + ' and ' + d + ' divide evenly. I can split both wholes into ' + common + ' equal parts.',
        pieces,
        'I ' + (difference ? 'subtract' : 'add') + ' the piece counts and keep the same unit. ' + equation + '.'
      ],
      hint: b === d ? 'What stays the same about the size of the pieces?' :
        'Find a number of equal parts that works for both strips. Then count the shaded parts.',
      misconception: b === d ? 'Changing the denominator when combining counts.' : 'Combining pieces of different sizes.',
      correction: 'Use equal parts of the same whole. Each part is 1/' + common + '. Now ' +
        (difference ? 'take ' + n + ' away from ' + m : 'combine ' + m + ' and ' + n) + '.',
      explanation: equation + '.' + reduced + ' The denominator names the size of each piece.',
      draw: function (model, hint, step) {
        var parts = strip(10, a, b, model || hint || step ? common : b, left) +
          strip(58, c, d, model || hint || step ? common : d, sign + ' ' + right);
        if (step) {
          var cue = step === 1 ? common + ' equal parts in each whole' :
            fraction(m, common) + join + fraction(n, common) + ' = ?';
          parts += label(240, 121, cue);
          return svg(134, left + join + right + '. ' + cue, parts);
        }
        if (model) {
          parts += line(12, 102, 466, 102) + strip(112, result, common, common, answer);
          if (!difference) parts += line(78 + m * 384 / common, 106, 78 + m * 384 / common, 152);
          if (difference) {
            for (var i = result; i < m; i++) {
              parts += line(82 + i * 384 / common, 142, 74 + (i + 1) * 384 / common, 116);
            }
          }
        }
        return svg(model ? 158 : 102, 'Equal wholes showing ' + left + join + right + '.' +
          (model ? ' In equal parts, ' + equation : ''), parts);
      }
    };
  }

  lesson(3, 'equivalent-fractions', 'Rename the same amount', 'Multiply the numerator and denominator by the same number.', [
    [1, 2, 2], [1, 3, 3], [2, 5, 2], [3, 4, 2, 'A garden is 3/4 planted. Write the same fraction of the garden in eighths.']
  ], equivalent);
  lesson(3, 'like-denominators', 'Add and subtract like fractions', 'Count equal-size pieces without changing the denominator.', [
    [1, 5, 2, 5, '+'], [5, 8, 2, 8, '−'], [4, 9, 1, 9, '+'],
    [7, 10, 4, 10, '−', 'A jug holds 7/10 liter of water. You pour out 4/10 liter. How much is left in liters?', 'liter']
  ], combineFractions);
  lesson(3, 'unlike-denominators', 'Find a common denominator', 'Rename both amounts in equal-size pieces before adding or subtracting.', [
    [1, 2, 1, 4, '+'], [2, 3, 1, 2, '−'], [1, 3, 1, 4, '+'],
    [3, 4, 1, 8, '−', 'A ribbon is 3/4 meter long. You cut off 1/8 meter. What length is left in meters?', 'meter']
  ], combineFractions);

  function hundredths(amount, mode, context) {
    var fromFraction = mode === 'fraction', toDecimal = mode === 'percent';
    var n = fromFraction ? amount[0] * (100 / amount[1]) : amount;
    var decimal = String(n / 100), percent = n + '%', ratio = n + '/100';
    var given = fromFraction ? fraction(amount[0], amount[1]) : (toDecimal ? percent : decimal);
    var result = toDecimal ? decimal : percent;
    var rows = Math.floor(n / 10), cells = n % 10;
    var equation = (fromFraction ? given + ' = ' : '') + decimal + ' = ' + ratio + ' = ' + percent;
    return {
      prompt: context || 'Write ' + given + ' as a ' + (toDecimal ? 'decimal.' : 'percentage.'), answer: result,
      build: { kind: 'grid', given: given, amount: n, mode: mode, groups: fromFraction ? amount[1] : 0 },
      work: fromFraction ? [
        part('Split 100 squares into ' + amount[1] + ' equal groups. How many squares are in one group?', 100 / amount[1],
          'Divide all 100 squares into the number of groups named by the denominator.',
          'Each group has ' + (100 / amount[1]) + ' squares because 100 ÷ ' + amount[1] + ' = ' + (100 / amount[1]) + '.'),
        part('How many of those groups should you shade?', amount[0],
          'Read the numerator. It counts the equal groups you need.',
          'The top number tells me to use ' + amount[0] + (amount[0] === 1 ? ' group.' : ' groups.'))
      ] : [
        part('How many full rows are shaded?', rows,
          'Count only rows with all ten squares shaded. Write 0 if there are none.',
          'I see ' + rows + (rows === 1 ? ' full row' : ' full rows') + '. That covers ' + rows * 10 + ' squares.'),
        part('How many more squares are shaded outside those full rows?', cells,
          'Look for a partly shaded row. If there is none, write 0.',
          'I count ' + cells + (cells === 1 ? ' single square' : ' single squares') + ' beyond the full rows.')
      ],
      finish: fromFraction ? 'Find the shaded squares in all those groups. Write that count out of 100 as a percent.' :
        toDecimal ? 'Write the tenths digit and then the hundredths digit after the decimal point.' :
          'Count ten for each full row, then add any single squares. Write the shaded count as a percent.',
      step: fromFraction
        ? focusStep('Into how many equal parts should you split the whole grid?', amount[1], amount[0],
          'Share all 100 squares equally among the ' + amount[1] + ' parts. Count the parts named by the numerator.',
          amount[0], 'The numerator counts parts of this fraction. Rename it in hundredths before you write a percent.')
        : focusStep('What part of the whole grid is one square?', 'One hundredth', 'One tenth',
          'The grid has ten rows of ten. One row is a tenth. A single square is a hundredth.',
          n / 10, 'Check the place value. One small square is a hundredth. A whole row is a tenth.'),
      steps: [
        'The grid is one whole. Each square is one hundredth of it.',
        fromFraction ? 'I split each part into ' + (100 / amount[1]) + ' squares. ' + given + ' = ' + ratio + '.' :
          'I see ' + rows + ' full rows and ' + cells + ' more squares. That makes ' + n + ' hundredths.',
        'Percent means out of one hundred. ' + equation + '.'
      ],
      hint: 'Each row holds ten squares. Think about how many squares make one whole.',
      misconception: fromFraction ? 'Using the numerator as the percentage without finding the part out of one hundred.' :
        'Mixing up tenths and hundredths.',
      correction: 'Count each full row as ten hundredths. ' + (rows * 10) + ' + ' + cells + ' = ' + n + ' shaded squares out of 100.',
      explanation: equation + '. All name the same share of the grid.',
      draw: function (model, hint, step, working) {
        var grouped = working && fromFraction;
        var parts = '', outlines = '', middle, alt;
        if (grouped) {
          // Quarter grids use 5 by 5 blocks so a group never cuts a cell in half.
          var area = 100 / amount[1], cols = area === 25 ? 5 : Math.min(area, 10);
          var width = 20 * cols, height = 20 * area / cols;
          for (var group = 0; group < amount[1]; group++) {
            var x = 16 + group * width % 200, y = 12 + Math.floor(group * width / 200) * height;
            parts += box(x, y, width, height, group < amount[0] ? mint : white);
            outlines += '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height +
              '" fill="none" stroke="' + ink + '" stroke-width="5"/>';
          }
          middle = area + ' per group';
          alt = 'The same grid split into ' + amount[1] + ' equal groups of ' + area + ' squares.';
        } else {
          parts = '<rect x="16" y="12" width="200" height="' + (rows * 20) + '" fill="' + mint + '"/>';
          if (cells) parts += '<rect x="16" y="' + (12 + rows * 20) + '" width="' + (cells * 20) + '" height="20" fill="' + mint + '"/>';
          middle = model || step === 2 ? ratio : working ? rows + (rows === 1 ? ' full row' : ' full rows') :
            step === 1 ? '1 square = 1/100' : hint ? '10 per row' : 'One whole grid';
          alt = 'A ten by ten grid. ' + rows + ' full rows shaded and ' + cells + ' more cells shaded.';
        }
        for (var i = 0; i <= 10; i++) {
          parts += line(16 + i * 20, 12, 16 + i * 20, 212) + line(16, 12 + i * 20, 216, 12 + i * 20);
        }
        parts += outlines + label(345, 54, given, 27) + label(345, 109, middle) +
          label(345, 171, model ? result : toDecimal ? 'Decimal?' : 'Percent?', 24);
        return svg(224, alt + ' ' + (model ? equation : 'Given amount ' + given + '. ' + middle) + '.', parts);
      }
    };
  }

  lesson(4, 'decimal-to-percent', 'Read a decimal as a percent', 'Use a hundred grid to connect place value and percent.', [
    [25, 'decimal'], [60, 'decimal'], [8, 'decimal'], [45, 'decimal', 'A battery has 0.45 of its full charge. What percentage is left?']
  ], hundredths);
  lesson(4, 'percent-to-decimal', 'Read a percent as a decimal', 'Write the part out of one hundred in decimal form.', [
    [35, 'percent'], [70, 'percent'], [4, 'percent'], [92, 'percent', 'A tank is 92% full. Write the part that is full as a decimal.']
  ], hundredths);
  lesson(4, 'fraction-to-percent', 'Connect fractions, decimals and percents', 'Make an equivalent fraction with a denominator of one hundred.', [
    [[1, 2], 'fraction'], [[3, 4], 'fraction'], [[1, 5], 'fraction'],
    [[2, 5], 'fraction', 'A team won 2/5 of its games. What percentage did it win?']
  ], hundredths);

  function storyClues(clues, extra) {
    var parts = '';
    clues.forEach(function (text, i) {
      var x = 14 + (i % 2) * 232, y = 10 + Math.floor(i / 2) * 54;
      parts += box(x, y, 220, 44, extra != null && extra !== i ? '#e2f5ee' : white, extra === i) + label(x + 110, y + 29, text);
      if (extra === i) parts += line(x + 10, y + 23, x + 210, y + 23);
    });
    return svg(118, 'Quantities in the story. ' + clues.join('. ') + '.' +
      (extra == null ? '' : ' Set aside ' + clues[extra] + '.'), parts);
  }

  function story(kind, a, b, c, prompt, clues, unit, extra, last) {
    var share = kind === 'share', middle = share ? a + b : a * b;
    var skip = extra == null ? 3 : extra;
    var answer = share ? middle / c : middle - c;
    var eq1 = a + (share ? ' + ' : ' × ') + b + ' = ' + middle;
    var eq2 = middle + (share ? ' ÷ ' : ' − ') + c + ' = ' + answer;
    return {
      prompt: prompt, answer: answer, unit: unit,
      build: { kind: 'story', share: share, clues: clues, values: [a, b, c],
        skip: skip, last: last == null ? (skip === 3 ? 2 : 3) : last },
      work: [
        part(share ? 'How many items are there before you share?' : 'How many items are there before the change?', middle,
          share ? 'Add the two amounts that will go into the shares.' : 'Count one equal amount for each group. Multiply to find the total.',
          (share ? 'I join the two parts. ' : 'I count all the equal groups. ') + eq1 + '.'),
        part(share ? 'How many equal shares do you need?' : 'How many must you take away from the total?', c,
          share ? 'Look for who or what receives the items.' : 'Find the part that was used, sold or filled.',
          share ? 'I need ' + c + ' equal shares.' : 'I take ' + c + ' away from the starting total.')
      ],
      finish: (share ? 'Divide the total into equal shares.' : 'Subtract the change from the total.') + ' Give your answer in ' + unit + '.',
      step: focusStep('Which expression finds the total before the last step?', a + (share ? ' + ' : ' × ') + b,
        a + (share ? ' × ' : ' + ') + b,
        (share ? 'Put the two parts together.' : 'Multiply the group count by the number in each group.') +
          ' The detail “' + clues[skip] + '” does not affect the total.',
        middle, share ? 'That is the total before sharing. How many equal shares are needed?' :
          'That is the starting total. What changed after that?'),
      steps: [
        'I need ' + unit + '. The clue “' + clues[skip] + '” does not change that quantity.',
        (share ? 'I combine both parts. ' : 'I find the total in the equal groups. ') + eq1 + '.',
        (share ? 'I share the total equally. ' : 'I take away what was used. ') + eq2 + '.'
      ],
      hint: share ? 'What is the total before it is shared? Which number tells how many shares?' :
        'Find how many there were in all the groups before any were used.',
      misconception: share ? 'Sharing just one part of the total.' : 'Adding the group count and group size.',
      correction: (share ? 'Put both parts in the same bar. ' : 'Read each equal part of the top bar. ') +
        eq1 + '. Use that total in the second step.',
      explanation: eq1 + '. Then ' + eq2 + '. The answer is ' + answer + ' ' + unit + '.',
      draw: function (model, hint, step, working) {
        if (working) step = 2;
        if (step === 1) return storyClues(clues, skip);
        if (!model && !hint && !step) return storyClues(clues);
        var w = 432, parts = '', i;
        function segment(y, offset, length, text, shaded) {
          return box(24 + offset, y, length, 40, shaded ? mint : white) + label(24 + offset + length / 2, y + 27, text);
        }
        if (share) {
          var first = w * a / middle;
          parts += segment(12, 0, first, a, true) + segment(12, first, w - first, b);
          for (i = 0; i < c; i++) parts += segment(94, i * w / c, w / c, model ? answer : '?', true);
        } else {
          for (i = 0; i < a; i++) parts += segment(12, i * w / a, w / a, b, true);
          var used = w * c / middle;
          parts += segment(94, 0, used, c) + segment(94, used, w - used, model ? answer : '?', true);
        }
        parts += label(240, 79, model || step === 2 ? eq1 : 'Total?') + label(240, 163, model ? eq2 : share ? 'Each share?' : 'Left over?');
        var support = share ? 'Combine ' + a + ' and ' + b + ', then share among ' + c + ' groups.' :
          'Start with ' + a + ' groups of ' + b + ', then take away ' + c + '.';
        return svg(178, model ? eq1 + '. ' + eq2 + '.' : (step === 2 ? eq1 + '. ' : '') + support, parts);
      }
    };
  }

  lesson(5, 'combine-and-share', 'Find a total, then share it', 'Identify useful information and choose two operations.', [
    ['share', 14, 10, 4, 'We mix 14 red beads and 10 blue beads, then share them equally among 4 cups. The job takes 5 minutes. How many beads go in each cup?',
      ['14 red beads', '10 blue beads', '4 cups', '5 minutes'], 'beads per cup'],
    ['share', 18, 12, 6, 'A cook has 2 empty boxes nearby. The cook shares 18 apples and 12 pears equally across 6 trays. How many pieces of fruit per tray?',
      ['2 empty boxes', '18 apples', '12 pears', '6 trays'], 'pieces of fruit per tray', 0],
    ['share', 21, 15, 4, 'There are 4 tables with 3 chairs each. We share 21 pens and 15 pencils equally among the tables. How many writing tools per table?',
      ['4 tables', '3 chairs per table', '21 pens', '15 pencils'], 'writing tools per table', 1, 0],
    ['share', 22, 10, 4, 'Our library opens at 9. We pack 22 fiction books and 10 poetry books equally into 4 crates. How many books are in each crate?',
      ['9 o’clock', '22 fiction books', '10 poetry books', '4 crates'], 'books per crate', 0]
  ], story);

  lesson(5, 'groups-then-change', 'Find a total, then take some away', 'Use group size, number of groups and the change. Leave out extra details.', [
    ['take', 4, 6, 7, 'A baker made 4 trays of 6 rolls and sold 7 rolls. The oven has 2 racks. How many rolls are left?',
      ['4 trays', '6 per tray', '7 sold', '2 racks'], 'rolls'],
    ['take', 5, 8, 12, 'Each desk seats 2. A class opened 5 packs of 8 stickers and used 12 stickers. How many stickers are left?',
      ['2 seats per desk', '5 packs', '8 per pack', '12 used'], 'stickers', 0],
    ['take', 3, 9, 8, 'There were 3 rows of 9 seedlings. A gardener planted 8 seedlings outdoors and watered for 10 minutes. How many still need planting?',
      ['3 rows', '9 per row', '8 planted', '10 minutes'], 'seedlings'],
    ['take', 6, 5, 14, 'A bus has 6 rows of 5 seats. At stop 3, a group of 14 boards the empty bus. How many seats are free if everyone sits?',
      ['6 rows', '5 per row', 'stop 3', '14 riders'], 'free seats', 2]
  ], story);

  function missingStart(change, end, prompt, unit) {
    var start = end - change[1] - change[0], middle = end - change[1];
    function op(n) { return (n < 0 ? '− ' : '+ ') + Math.abs(n); }
    var eq1 = end + ' ' + op(-change[1]) + ' = ' + middle, eq2 = middle + ' ' + op(-change[0]) + ' = ' + start;
    var check = start + ' ' + op(change[0]) + ' ' + op(change[1]) + ' = ' + end;
    return {
      prompt: prompt, answer: start, unit: unit,
      build: { kind: 'reverse', changes: change, end: end },
      work: [
        part('How many were there just before the last change?', middle,
          'Start at ' + end + ' and undo the last change. ' + (change[1] > 0 ? 'Take back the gain.' : 'Put back what went away.'),
          'I undo the last change. ' + eq1 + '.'),
        part('To undo the first change, how many must you ' + (change[0] > 0 ? 'subtract?' : 'add back?'), Math.abs(change[0]),
          'Read the first change in the story. Use the same amount in the opposite direction.',
          'I undo ' + op(change[0]) + ' by ' + (change[0] > 0 ? 'subtracting ' : 'adding ') + Math.abs(change[0]) + '.')
      ],
      finish: 'Find the start. Follow the story forward from your answer and check that you reach ' + end + '.',
      step: focusStep('At the end there are ' + end + '. How can you undo the last change?',
        end + ' ' + op(-change[1]), end + ' ' + op(change[1]),
        'The last change was ' + op(change[1]) + '. Reverse it before you undo the first change.',
        middle, 'That puts you back one step. There is one more change to undo to find the start.'),
      steps: [
        'The starting amount is missing. I begin with the final ' + end + ' ' + unit + '.',
        'I undo the last change first. ' + eq1 + '.',
        'I undo the first change next. ' + eq2 + '. I check forward. ' + check + '.'
      ],
      hint: 'Start at the end. Which change happened last? How could you undo it?',
      misconception: 'Making the same changes again from the ending amount.',
      correction: 'Travel back one arrow. Reverse ' + op(change[1]) + ' with ' + op(-change[1]) + '. ' + eq1 + '. Now undo the other arrow.',
      explanation: 'Checking forward from ' + start + ' ' + unit + ' gives ' + check + '.',
      draw: function (model, hint, step, working) {
        if (working) step = 2;
        if (!model && !hint && !step) return storyClues(['At first?', op(change[0]), op(change[1]), 'At the end ' + end]);
        var parts = '', values = [model ? start : '?', model || step === 2 ? middle : '?', end];
        for (var i = 0; i < 3; i++) {
          var x = 12 + i * 178;
          parts += box(x, 45, 100, 44, i === 2 ? mint : white) + label(x + 50, 74, values[i], 23);
          if (i < 2) parts += label(x + 139, 72, '→', 26) + label(x + 139, 36, op(change[i]));
        }
        parts += label(62, 32, 'Start') + label(418, 32, 'End');
        parts += label(240, 125, model ? eq2 + '     ←     ' + eq1 : step === 2 ? '←   ' + eq1 : '←   Work back from the end');
        return svg(142, 'Start ' + values[0] + ', then ' + op(change[0]) + ', then ' + op(change[1]) +
          ', ending at ' + end + '.' + (model ? ' ' + eq1 + '. ' + eq2 + '.' : step === 2 ? ' Undo the last change. ' + eq1 + '.' : ''), parts);
      }
    };
  }

  lesson(5, 'missing-start', 'Find the missing start', 'Undo two changes in reverse order, then check forward.', [
    [[7, -5], 18, 'Some birds were on a fence. Then 7 landed and 5 flew away. Now there are 18. How many were there at first?', 'birds'],
    [[-8, 3], 14, 'We used 8 sheets of paper and added 3 new sheets to the stack. Now the stack has 14 sheets. How many were there at the start?', 'sheets'],
    [[9, -6], 24, 'A bus picked up 9 riders, then 6 got off. Now it carries 24 riders. How many riders were on the bus to begin with?', 'riders'],
    [[-12, 7], 28, 'A shop sold 12 kites in the morning and received 7 more in the afternoon. It closed with 28 kites. How many did it have at opening?', 'kites']
  ], missingStart);

  // Grades 6–12 Visual Math Routines (Category 6: Algebra & data (6–12))
  function fmtLinExpr(m, b) {
    var mStr = m === 1 ? 'x' : (m === -1 ? '−x' : m + 'x');
    if (b === 0) return 'y = ' + mStr;
    return 'y = ' + mStr + (b > 0 ? ' + ' + b : ' − ' + Math.abs(b));
  }

  function linearSystems(m1, b1, m2, b2, context, unit) {
    var dm = m1 - m2;
    var db = b2 - b1;
    var xInt = Math.round((db / dm) * 100) / 100;
    var yInt = Math.round((m1 * xInt + b1) * 100) / 100;
    var e1 = fmtLinExpr(m1, b1);
    var e2 = fmtLinExpr(m2, b2);
    var stepEq = dm + 'x = ' + db;
    return {
      prompt: context || ('Where do ' + e1 + ' and ' + e2 + ' intersect? Find the x-coordinate.'),
      answer: xInt,
      unit: unit || '',
      build: { kind: 'coordinate', m: [m1, 1], b: b1, m2: m2, b2: b2, p1: [0, b1], p2: [xInt, yInt] },
      work: [
        part('Set both y expressions equal and collect the x-terms: (' + m1 + ' − ' + m2 + ')x = ? What is the coefficient of x?', dm,
          'Subtract ' + m2 + 'x from ' + m1 + 'x to put all x-terms on one side.',
          'Subtracting ' + m2 + 'x from both sides leaves ' + dm + 'x.'),
        part('Collect the constant terms on the other side: ' + b2 + ' − (' + b1 + ') = ?', db,
          'Undo ' + (b1 >= 0 ? '+ ' + b1 : '− ' + Math.abs(b1)) + ' on the left side by doing the inverse to ' + b2 + '.',
          'The constant side simplifies to ' + db + ', giving ' + stepEq + '.')
      ],
      finish: 'Divide ' + db + ' by ' + dm + ' to find x, then check that both equations give y = ' + yInt + '.',
      step: focusStep('What is the first step to solve ' + e1 + ' and ' + e2 + ' by substitution?',
        'Set ' + e1.slice(4) + ' = ' + e2.slice(4), 'Add the two slopes together',
        'At the crossing point both equations share the same y-value, so set the two right-hand expressions equal.',
        db !== xInt ? db : yInt,
        db !== xInt
          ? ('That is the constant difference before dividing by ' + dm + '. Divide to finish finding x.')
          : ('That is the y-coordinate at the crossing point! The question asks for the x-coordinate.')),
      steps: [
        'At the intersection, both lines have the same y: ' + e1.slice(4) + ' = ' + e2.slice(4) + '.',
        'Subtract ' + m2 + 'x and adjust constants: ' + stepEq + '.',
        'Divide by ' + dm + ': x = ' + xInt + ', and y = ' + yInt + ' in both equations.'
      ],
      hint: 'Set both expressions equal, move x-terms to one side and constants to the other.',
      misconception: 'Adding the two x-terms instead of subtracting when moving across the equals sign.',
      correction: 'Subtract ' + m2 + 'x from both sides so ' + stepEq + '. Then x = ' + xInt + ' and y = ' + yInt + '.',
      explanation: 'At (' + xInt + ', ' + yInt + '), both ' + e1 + ' and ' + e2 + ' evaluate to ' + yInt + '.',
      draw: function (model, hint, step, working) {
        if (working) step = 1;
        var gx = 54, gy = 14, gw = 200, gh = 152;
        var maxX = Math.max(6, Math.ceil(xInt) + 2);
        var maxY = Math.max(10, Math.ceil(Math.max(yInt, m1 * maxX + b1, m2 * maxX + b2)) + 2);
        var minY = Math.min(0, Math.floor(Math.min(b1, b2)) - 1);
        var px = function (xv) { return (gx + (xv / maxX) * gw).toFixed(1); };
        var py = function (yv) { return (gy + gh - ((yv - minY) / Math.max(1, maxY - minY)) * gh).toFixed(1); };
        var parts = box(gx, gy, gw, gh, white);
        parts += line(gx, py(0), gx + gw, py(0)) + line(px(0), gy, px(0), gy + gh);
        parts += '<line x1="' + px(0) + '" y1="' + py(b1) + '" x2="' + px(maxX) + '" y2="' + py(m1 * maxX + b1) + '" stroke="' + teal + '" stroke-width="3"/>';
        parts += '<line x1="' + px(0) + '" y1="' + py(b2) + '" x2="' + px(maxX) + '" y2="' + py(m2 * maxX + b2) + '" stroke="' + blue + '" stroke-width="3" stroke-dasharray="6 4"/>';
        if (model || step === 2) {
          parts += dot(px(xInt), py(yInt), 6, false);
        }
        parts += label(368, 42, e1, 16) + label(368, 70, e2, 16);
        parts += label(368, 112, model ? ('(' + xInt + ', ' + yInt + ')') : (step === 2 ? stepEq : (hint || step === 1 ? 'Set y equal' : 'Crossing x = ?')), 18);
        return svg(182, 'Two-line graph of ' + e1 + ' and ' + e2 + (model ? (' intersecting at (' + xInt + ', ' + yInt + ').') : step === 2 ? ' Collect like terms to get ' + stepEq + '.' : step === 1 ? ' Set the two expressions for y equal.' : '.'), parts);
      }
    };
  }

  function quadraticArea(a, b, askKind, context, unit) {
    var mid = a + b;
    var cst = a * b;
    var askConst = askKind === 'const';
    var ans = askConst ? cst : mid;
    var expr = '(x + ' + a + ')(x + ' + b + ')';
    var expanded = 'x² + ' + mid + 'x + ' + cst;
    return {
      prompt: context || (askConst
        ? ('Use the 2×2 area box to expand ' + expr + '. What is the constant corner term?')
        : ('Use the 2×2 area box to expand ' + expr + '. What is the middle x-coefficient b in x² + bx + ' + cst + '?')),
      answer: ans,
      unit: unit || '',
      build: { kind: 'distributive', binomial: true, a: a, b: b, variable: 'x', askConst: askConst },
      work: [
        part('Multiply the two outer variable-by-constant boxes: ' + a + 'x + ' + b + 'x = ?x (enter the coefficient)', mid,
          'Add the two x-boxes diagonally: ' + a + 'x and ' + b + 'x combine to (' + a + ' + ' + b + ')x.',
          'Combining the two x-boxes gives ' + mid + 'x.'),
        part('Multiply the bottom-right constant corner: ' + a + ' × ' + b + ' = ?', cst,
          'Multiply row edge ' + a + ' by column edge ' + b + ' (do not add them).',
          'The constant corner area is ' + a + ' × ' + b + ' = ' + cst + '.')
      ],
      finish: askConst ? 'Write the constant corner product a × b.' : 'Write the combined middle x-coefficient a + b.',
      step: !askConst ? focusStep('How do you find the coefficient of x in ' + expr + '?',
        'Add the two x coefficients', 'Multiply the two constants',
        'The two x terms combine because they have the same variable.', cst,
        'That product gives the constant term. Combine the two x terms instead.') : focusStep('How do you find the bottom-right constant box in ' + expr + '?',
        'Multiply ' + a + ' × ' + b, 'Add ' + a + ' + ' + b,
        'Area of a rectangle is length × width, so the constant corner multiplies ' + a + ' × ' + b + ' while the two x-boxes add.',
        askConst ? mid : cst, askConst ? 'That is the sum for the middle x-term. Multiply for the constant corner!' : 'That is the constant corner product. Add the two x-boxes for the middle term!'),
      steps: [
        'Label the top edges x and +' + a + ', and the left edges x and +' + b + '.',
        'Fill all four boxes: x², ' + a + 'x, ' + b + 'x, and ' + cst + '.',
        'Combine like terms: ' + expr + ' = ' + expanded + '.'
      ],
      hint: 'Each box is row edge × column edge; then add the two diagonal x-boxes.',
      misconception: 'Dropping the middle linear boxes (writing x² + ' + cst + ') or adding instead of multiplying in the constant corner.',
      correction: 'Four boxes give x² + ' + a + 'x + ' + b + 'x + ' + cst + ' = ' + expanded + '.',
      explanation: expr + ' expands to ' + expanded + ' (middle coefficient ' + mid + ', constant ' + cst + ').',
      draw: function (model, hint, step, working) {
        if (working) step = 2;
        var x0 = 96, y0 = 36, cw = 110, ch = 56;
        var parts = label(x0 + cw / 2, 24, 'x', 18) + label(x0 + cw * 1.5, 24, '+' + a, 18) +
          label(x0 - 24, y0 + ch / 2 + 6, 'x', 18) + label(x0 - 24, y0 + ch * 1.5 + 6, '+' + b, 18);
        parts += box(x0, y0, cw, ch, '#e2f5ee') + label(x0 + cw / 2, y0 + 35, 'x²', 20);
        parts += box(x0 + cw, y0, cw, ch, (model || step >= 1) ? '#eef5ff' : white) + label(x0 + cw * 1.5, y0 + 35, (model || step >= 1) ? (a + 'x') : '?', 19);
        parts += box(x0, y0 + ch, cw, ch, (model || step >= 1) ? '#eef5ff' : white) + label(x0 + cw / 2, y0 + ch + 35, (model || step >= 1) ? (b + 'x') : '?', 19);
        parts += box(x0 + cw, y0 + ch, cw, ch, model ? mint : white) + label(x0 + cw * 1.5, y0 + ch + 35, model ? String(cst) : (step === 2 ? (a + '×' + b) : '?'), 19);
        parts += label(406, 94, model ? expanded : (hint ? '4 boxes' : expr), 16);
        return svg(170, '2 by 2 quadratic area box for ' + expr + (model ? (' showing ' + expanded + '.') : step === 2 ? ' Multiply the two constant edges.' : step === 1 ? ' Fill the two boxes with one x edge.' : '.'), parts);
      }
    };
  }

  function dataCenterOutlier(vals, measure, context, unit) {
    var sorted = vals.slice().sort(function (u, v) { return u - v; });
    var n = sorted.length;
    var sum = sorted.reduce(function (acc, v) { return acc + v; }, 0);
    var mean = Math.round((sum / n) * 100) / 100;
    var midIdx = Math.floor(n / 2);
    var median = n % 2 === 1 ? sorted[midIdx] : (sorted[midIdx - 1] + sorted[midIdx]) / 2;
    var unsortedMid = vals[midIdx];
    var isMean = measure === 'mean';
    var ans = isMean ? mean : median;
    return {
      prompt: context || (isMean
        ? ('Find the mean (balance point) of the data set: ' + vals.join(', ') + '.')
        : ('Sort the data set and find the median: ' + vals.join(', ') + '.')),
      answer: ans,
      unit: unit || '',
      build: { kind: 'data_plot', values: vals.slice(), measure: measure },
      work: [
        part('Write the smallest value after sorting least to greatest.', sorted[0],
          'Scan the whole list [' + vals.join(', ') + '] to find the minimum.',
          'Sorted order starts at ' + sorted[0] + ': [' + sorted.join(', ') + '].'),
        part(isMean ? ('What is the sum of all ' + n + ' values?') : 'Write the largest value in the sorted list.', isMean ? sum : sorted[n - 1],
          isMean ? 'Add all ' + n + ' values carefully before dividing by ' + n + '.' : 'Check the right end of the sorted list.',
          isMean ? ('The sum is ' + sum + '; next divide by ' + n + '.') : ('The sorted list runs from ' + sorted[0] + ' to ' + sorted[n - 1] + '.'))
      ],
      finish: isMean ? ('Divide the sum ' + sum + ' by ' + n + ' to find the mean.') : 'Pick the exact middle value of the sorted list to find the median.',
      step: isMean ? focusStep('How do you find the mean?',
        'Add the values and divide by the count', 'Pick the middle value after sorting',
        'Sharing the total equally gives the mean.', sum, 'That is the total. Divide it by the number of values.') : focusStep('What must you do BEFORE picking the middle number for the median?',
        'Sort from least to greatest', 'Pick the middle of the raw list',
        'The median is the center of the ordered data. For two middle values, use their average.',
        unsortedMid !== median ? unsortedMid : sorted[n - 1],
        'Cross off one value at each end of the sorted list until you reach the middle.'),
      steps: [
        'Sort least to greatest: ' + sorted.join(', ') + '.',
        isMean ? ('Add all ' + n + ' values: sum = ' + sum + '.') : ('Cross off pairs from both ends to reach the middle rank.'),
        isMean ? ('Divide by ' + n + ': mean = ' + sum + ' ÷ ' + n + ' = ' + mean + '.') : ('The true median is ' + median + ' (mean = ' + mean + ').')
      ],
      hint: isMean ? 'Mean is the balance point: sum ÷ count.' : 'Always sort from least to greatest before finding the middle value.',
      misconception: isMean ? 'Forgetting to divide the sum by how many data points there are.' : 'Picking the middle of an unsorted list.',
      correction: 'Sorted: [' + sorted.join(', ') + ']. Median = ' + median + ', Mean = ' + sum + ' ÷ ' + n + ' = ' + mean + '.',
      explanation: 'In sorted order [' + sorted.join(', ') + '], median is ' + median + ' and mean is ' + mean + '.',
      draw: function (model, hint, step, working) {
        if (working) step = 2;
        var axL = 44, axR = 436, axY = 112;
        var lo = sorted[0] - 1, hi = sorted[n - 1] + 1, sp = Math.max(2, hi - lo);
        var px = function (v) { return (axL + ((v - lo) / sp) * (axR - axL)).toFixed(1); };
        var parts = line(axL, axY, axR, axY);
        var seen = Object.create(null);
        sorted.forEach(function (v) {
          seen[v] = (seen[v] || 0) + 1;
          parts += dot(px(v), axY - 14 - (seen[v] - 1) * 16, 6, false);
          if (seen[v] === 1) parts += label(px(v), axY + 22, String(v), 14);
        });
        if (model) {
          var markX = px(ans);
          parts += '<line x1="' + markX + '" y1="42" x2="' + markX + '" y2="' + axY + '" stroke="' + blue + '" stroke-width="3" stroke-dasharray="4 3"/>';
        }
        parts += label(240, 26, (model || step >= 1) ? ('Sorted: ' + sorted.join(', ')) : ('Raw: ' + vals.join(', ')), 16);
        parts += label(240, 158, model ? ((isMean ? 'Mean = ' : 'Median = ') + ans) : (step === 2 ? (isMean ? 'Add each value once' : 'Cross off pairs from the ends') : hint ? (isMean ? 'Sum ÷ ' + n : 'Sort first!') : (isMean ? 'Balance point?' : 'Middle value?')), 17);
        return svg(172, 'Dot plot of ' + sorted.join(', ') + (model ? (' showing ' + (isMean ? 'mean ' : 'median ') + ans + '.') : step === 2 ? (isMean ? ' Add all values.' : ' Take one from each end.') : step === 1 ? ' The values are in order.' : '.'), parts);
      }
    };
  }

  lesson(6, 'linear-systems-intersect', 'Systems of two linear equations', 'Graph two lines and set expressions equal to find the shared intersection point.', [
    [2, 1, 1, 3],
    [3, 0, 1, 4],
    [2, 2, 1, 5],
    [3, 1, 1, 7, 'Gym A charges $3 per visit plus $1. Gym B charges $1 per visit plus $7. At how many visits do they cost the same?', 'visits']
  ], linearSystems);

  lesson(6, 'quadratic-area-factor', 'Quadratic area box & factoring', 'Use a 2×2 area model to connect (x + a)(x + b) to x² + (a+b)x + ab.', [
    [2, 3, 'const'],
    [2, 4, 'mid'],
    [3, 5, 'const'],
    [4, 5, 'mid', 'A rectangular deck has length (x + 4) and width (x + 5). What is the middle x-coefficient when expanded?', '']
  ], quadraticArea);

  lesson(6, 'data-center-outlier', 'Center, spread & outliers', 'Sort data before finding the median and compare how outliers shift the mean.', [
    [[11, 3, 9, 5, 7], 'median'],
    [[4, 6, 8, 10], 'mean'],
    [[12, 4, 10, 6, 8], 'median'],
    [[16, 4, 12, 6, 8], 'median', 'Five daily reading times are 16, 4, 12, 6, 8 minutes. What is the median reading time?', 'minutes']
  ], dataCenterOutlier);

  // Parametric Fresh Numbers generator: builds 3 mathematically verified fresh
  // extra-practice items for any of the 20 lessons using a seeded PRNG.
  function mulberry32(seed) {
    var a = (Number(seed) >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateFreshPractice(routineId, seedInput) {
    var r = routines.find(function (entry) { return entry.id === routineId; });
    if (!r || !buildersById[routineId]) throw Error('Choose a lesson from the list.');
    var seed = seedInput != null && isFinite(Number(seedInput))
      ? ((Math.abs(Math.floor(Number(seedInput))) % 999983) || 1)
      : ((Date.now() % 999983) || 1);
    var rnd = mulberry32(seed);
    function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
    function intIn(lo, hi) { return lo + Math.floor(rnd() * (hi - lo + 1)); }
    function shuffleBits(len, count) {
      var arr = [];
      for (var i = 0; i < len; i++) arr.push(i < count ? '1' : '0');
      for (var j = len - 1; j > 0; j--) {
        var k = Math.floor(rnd() * (j + 1));
        var tmp = arr[j]; arr[j] = arr[k]; arr[k] = tmp;
      }
      return arr.join('');
    }
    var knownPrompts = Object.create(null);
    r.items.concat(r.review, r.extra).forEach(function (it) { knownPrompts[it.prompt] = true; });

    function sampleArgs(slot) {
      var isStory = slot === 2;
      switch (routineId) {
        case 'five-frame': {
          var first = intIn(1, 2), second = intIn(1, 3);
          var pat = shuffleBits(2, first) + shuffleBits(3, second);
          var pText = isStory
            ? pick([
                ['Each dot marks a sticker on a chart. How many stickers are there?', 'stickers'],
                ['Each dot marks a marble in a tray. How many marbles are there?', 'marbles'],
                ['Each dot marks a stamp in a row. How many stamps are there?', 'stamps']
              ])
            : [pick(['How many dots are in this frame?', 'How many spaces have a dot?', 'How many dots do you see?']), undefined];
          return [pat, first, second, pText[0], pText[1]];
        }
        case 'ten-frame': {
          var bot = intIn(1, 4);
          var tpat = '11111' + shuffleBits(5, bot);
          var tp = isStory
            ? pick([
                ['Each dot marks a crayon in a box. How many crayons are there?', 'crayons'],
                ['Each dot marks a leaf on a branch. How many leaves are there?', 'leaves'],
                ['Each dot marks a coin in a tray. How many coins are there?', 'coins']
              ])
            : [pick(['How many dots are in this ten-frame?', 'How many dots are in the two rows?', 'How many dots do you see?']), undefined];
          return [tpat, 5, bot, tp[0], tp[1]];
        }
        case 'count-on': {
          var big = intIn(5, 14), sm = intIn(2, Math.min(4, 19 - big));
          var swap = rnd() < 0.5;
          var a1 = swap ? sm : big, b1 = swap ? big : sm;
          if (!isStory) return [a1, b1];
          var noun = pick(['shells', 'beads', 'cards', 'coins', 'stickers']);
          return [a1, b1, 'You have ' + a1 + ' blue ' + noun + ' and ' + b1 + ' green ' + noun + '. How many ' + noun + ' do you have?', noun];
        }
        case 'doubles': {
          var n = intIn(3, 12);
          if (!isStory) return [n, n];
          var ctx = pick([
            ['Two boxes each hold ' + n + ' markers. How many markers in all?', 'markers'],
            ['Two shelves each hold ' + n + ' books. How many books in all?', 'books'],
            ['Two rows each have ' + n + ' chairs. How many chairs in all?', 'chairs']
          ]);
          return [n, n, ctx[0], ctx[1]];
        }
        case 'near-doubles': {
          var lo = intIn(3, 11), hi = lo + 1;
          var a2 = rnd() < 0.5 ? lo : hi, b2 = a2 === lo ? hi : lo;
          if (!isStory) return [a2, b2];
          var itemN = pick(['pencils', 'leaves', 'blocks', 'beads']);
          return [a2, b2, 'One jar has ' + a2 + ' ' + itemN + ' and another has ' + b2 + '. How many ' + itemN + ' in all?', itemN];
        }
        case 'make-ten': {
          var s = intIn(6, 9), need = 10 - s, add = intIn(need + 1, Math.min(9, 19 - s));
          if (!isStory) return [s, add, false];
          var ob = pick(['apples', 'stickers', 'blocks', 'marbles']);
          return [s, add, false, 'You have ' + s + ' ' + ob + ' and get ' + add + ' more. How many ' + ob + ' do you have now?', ob];
        }
        case 'bridge-ten': {
          var st = intIn(11, 18), toTen = st - 10, sub = intIn(toTen + 1, Math.min(9, st - 2));
          if (!isStory) return [st, sub, true];
          var ob2 = pick(['tickets', 'grapes', 'cards', 'pencils']);
          return [st, sub, true, 'You had ' + st + ' ' + ob2 + ' and used ' + sub + '. How many ' + ob2 + ' are left?', ob2];
        }
        case 'equal-sharing': {
          var gr = intIn(2, 6), each = intIn(2, 5);
          var tot = gr * each;
          if (!isStory) return [tot, gr, 'share'];
          var sc = pick([
            ['Share ' + tot + ' stickers equally among ' + gr + ' students. How many stickers does each student get?', 'stickers per student'],
            ['Share ' + tot + ' crackers equally onto ' + gr + ' plates. How many crackers go on each plate?', 'crackers per plate']
          ]);
          return [tot, gr, 'share', sc[0], sc[1]];
        }
        case 'equal-groups': {
          var sz = intIn(2, 6), cnt = intIn(3, 5);
          var tot2 = sz * cnt;
          if (!isStory) return [tot2, sz, 'group'];
          var sc2 = pick([
            ['Put ' + sz + ' apples in each bag. How many bags can you fill with ' + tot2 + ' apples?', 'bags', 'apples'],
            ['Pack ' + sz + ' crayons in each box. How many boxes can you fill with ' + tot2 + ' crayons?', 'boxes', 'crayons']
          ]);
          return [tot2, sz, 'group', sc2[0], sc2[1], sc2[2]];
        }
        case 'full-groups': {
          var sz3 = intIn(3, 6), cnt3 = intIn(3, 5), rem = intIn(1, sz3 - 1);
          var tot3 = sz3 * cnt3 + rem;
          if (!isStory) return [tot3, sz3, 'full'];
          return [tot3, sz3, 'full', 'A kit needs ' + sz3 + ' clips. How many complete kits can you make from ' + tot3 + ' clips?', 'kits', 'clips'];
        }
        case 'enough-space': {
          var sz4 = intIn(3, 6), cnt4 = intIn(3, 5), rem4 = intIn(1, sz4 - 1);
          var tot4 = sz4 * cnt4 + rem4;
          if (!isStory) return [tot4, sz4, 'fit'];
          return [tot4, sz4, 'fit', 'A bench seats up to ' + sz4 + ' students. How many benches are needed for all ' + tot4 + ' students?', 'benches', 'students'];
        }
        case 'equivalent-fractions': {
          var pair = pick([[1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 2], [1, 3, 4], [2, 3, 2], [2, 3, 4], [1, 4, 2], [1, 4, 3], [3, 4, 3], [2, 5, 2], [3, 5, 2], [4, 5, 2]]);
          if (!isStory) return pair;
          var tDen = pair[1] * pair[2];
          var denNames = { 4: 'fourths', 6: 'sixths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths' };
          return [pair[0], pair[1], pair[2], 'A bar is ' + pair[0] + '/' + pair[1] + ' shaded. Write the same amount in ' + (denNames[tDen] || (tDen + 'ths')) + '.'];
        }
        case 'like-denominators': {
          var d = pick([5, 6, 7, 8, 9, 10]);
          var isSub = rnd() < 0.5;
          var n1 = isSub ? intIn(3, d - 1) : intIn(1, d - 2);
          var n2 = isSub ? intIn(1, n1 - 1) : intIn(1, d - n1);
          var sg = isSub ? '−' : '+';
          if (!isStory) return [n1, d, n2, d, sg];
          return [n1, d, n2, d, sg, isSub
            ? 'A ribbon is ' + n1 + '/' + d + ' meter long. You cut off ' + n2 + '/' + d + ' meter. What length is left in meters?'
            : 'You walk ' + n1 + '/' + d + ' mile, then ' + n2 + '/' + d + ' mile. How far do you walk in miles?', isSub ? 'meter' : 'mile'];
        }
        case 'unlike-denominators': {
          var combos = [
            [1, 2, 1, 3, '+'], [1, 2, 1, 4, '+'], [1, 2, 1, 6, '+'], [1, 3, 1, 4, '+'],
            [1, 3, 1, 6, '+'], [1, 4, 1, 6, '+'], [2, 3, 1, 4, '+'], [1, 2, 1, 5, '+'],
            [2, 3, 1, 2, '−'], [3, 4, 1, 2, '−'], [5, 6, 1, 3, '−'], [4, 5, 1, 2, '−'],
            [3, 4, 1, 6, '−'], [5, 6, 1, 4, '−'], [3, 5, 1, 2, '−'], [7, 8, 1, 4, '−']
          ];
          var c = pick(combos);
          if (!isStory) return c;
          return [c[0], c[1], c[2], c[3], c[4], c[4] === '+'
            ? 'A recipe uses ' + c[0] + '/' + c[1] + ' cup of water and ' + c[2] + '/' + c[3] + ' cup of juice. How many cups of liquid are used?'
            : 'A board is ' + c[0] + '/' + c[1] + ' meter long. You saw off ' + c[2] + '/' + c[3] + ' meter. How many meters remain?', c[4] === '+' ? 'cup' : 'meter'];
        }
        case 'decimal-to-percent': {
          var pct = intIn(2, 96);
          if (!isStory) return [pct, 'decimal'];
          return [pct, 'decimal', 'A progress bar is ' + String(pct / 100) + ' full. What percentage is full?'];
        }
        case 'percent-to-decimal': {
          var pct2 = intIn(2, 96);
          if (!isStory) return [pct2, 'percent'];
          return [pct2, 'percent', 'A rain barrel is ' + pct2 + '% full. Write the full part as a decimal.'];
        }
        case 'fraction-to-percent': {
          var frac = pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [9, 20], [11, 20], [13, 20], [17, 20], [19, 20]]);
          if (!isStory) return [frac, 'fraction'];
          return [frac, 'fraction', 'A class completed ' + frac[0] + '/' + frac[1] + ' of its reading goal. What percentage is complete?'];
        }
        case 'combine-and-share': {
          var shares = intIn(3, 6), per = intIn(4, 9), sum = shares * per;
          var p1 = intIn(Math.max(4, Math.floor(sum / 3)), sum - 4), p2 = sum - p1;
          var decoy = intIn(2, 7);
          var tmpl = pick([
            ['We share ' + p1 + ' red and ' + p2 + ' blue tiles equally among ' + shares + ' tables. Each round takes ' + decoy + ' minutes. How many tiles per table?',
              [p1 + ' red tiles', p2 + ' blue tiles', shares + ' tables', decoy + ' minutes'], 'tiles per table', 3],
            ['A room has ' + decoy + ' posters. Share ' + p1 + ' big and ' + p2 + ' small marbles equally among ' + shares + ' jars. How many marbles per jar?',
              [decoy + ' posters', p1 + ' big marbles', p2 + ' small marbles', shares + ' jars'], 'marbles per jar', 0]
          ]);
          return ['share', p1, p2, shares, tmpl[0], tmpl[1], tmpl[2], tmpl[3]];
        }
        case 'groups-then-change': {
          var gCnt = intIn(3, 7), gSz = intIn(4, 9), tot5 = gCnt * gSz;
          var taken = intIn(4, Math.min(18, tot5 - 3)), decoy2 = intIn(2, 8);
          var tmpl2 = pick([
            ['A baker packs ' + gCnt + ' boxes of ' + gSz + ' muffins and sells ' + taken + ' muffins. The shop has ' + decoy2 + ' shelves. How many muffins are left?',
              [gCnt + ' boxes', gSz + ' per box', taken + ' sold', decoy2 + ' shelves'], 'muffins', 3],
            ['A class has ' + decoy2 + ' tables. It opens ' + gCnt + ' packs of ' + gSz + ' markers and uses ' + taken + ' markers. How many markers remain?',
              [decoy2 + ' tables', gCnt + ' packs', gSz + ' per pack', taken + ' used'], 'markers', 0]
          ]);
          return ['take', gCnt, gSz, taken, tmpl2[0], tmpl2[1], tmpl2[2], tmpl2[3]];
        }
        case 'missing-start': {
          var startVal = intIn(8, 28);
          var c1 = intIn(3, 11) * (rnd() < 0.5 ? 1 : -1);
          var c2 = intIn(2, 9) * (c1 > 0 ? -1 : 1);
          if (Math.abs(c1) === Math.abs(c2)) c2 = c2 > 0 ? c2 + 1 : c2 - 1;
          if (startVal + c1 < 2) startVal += Math.abs(c1) + 4;
          var endVal = startVal + c1 + c2;
          if (endVal < 4) { startVal += 10; endVal += 10; }
          var thing = pick(['books', 'marbles', 'cards', 'stickers', 'blocks']);
          var t1 = c1 > 0 ? 'gained ' + c1 : 'gave away ' + Math.abs(c1);
          var t2 = c2 > 0 ? 'added ' + c2 + ' more' : 'used ' + Math.abs(c2);
          return [[c1, c2], endVal, 'A bin had some ' + thing + '. We ' + t1 + ' and then ' + t2 + '. Now there are ' + endVal + ' ' + thing + '. How many were there at first?', thing];
        }
        case 'linear-systems-intersect': {
          var dm = pick([1, 2]);
          var m2 = intIn(1, 2);
          var m1 = m2 + dm;
          var xSol = intIn(2, 6);
          var b1 = intIn(0, 4);
          var b2 = b1 + dm * xSol;
          if (!isStory) return [m1, b1, m2, b2];
          var unitN = pick(['hours', 'rides', 'weeks', 'months']);
          return [m1, b1, m2, b2, 'Plan A costs $' + m1 + ' per ' + unitN.slice(0, -1) + ' + $' + b1 + '. Plan B costs $' + m2 + ' per ' + unitN.slice(0, -1) + ' + $' + b2 + '. At how many ' + unitN + ' do they cost the same?', unitN];
        }
        case 'quadratic-area-factor': {
          var qa = intIn(1, 7), qb = intIn(2, 8);
          var askK = rnd() < 0.5 ? 'const' : 'mid';
          if (!isStory) return [qa, qb, askK];
          return [qa, qb, askK, askK === 'const'
            ? ('A rectangular plot measures (x + ' + qa + ') by (x + ' + qb + ') meters. What is the constant corner term?')
            : ('A rectangular tile frame measures (x + ' + qa + ') by (x + ' + qb + '). What is the middle x-coefficient b?'), ''];
        }
        case 'data-center-outlier': {
          var baseV = intIn(2, 8);
          var stepV = pick([2, 3]);
          var sortedD = [baseV, baseV + stepV, baseV + stepV * 2, baseV + stepV * 3, baseV + stepV * 4];
          var rawD = [sortedD[4], sortedD[0], sortedD[2], sortedD[1], sortedD[3]];
          var meas = slot === 1 ? 'mean' : 'median';
          if (!isStory) return [rawD, meas];
          var nounD = pick(['quiz scores', 'daily miles', 'minutes', 'lap counts']);
          return [rawD, 'median', 'Five ' + nounD + ' are ' + rawD.join(', ') + '. What is the median?', nounD];
        }
        default:
          throw Error('Unsupported routine for fresh generation: ' + routineId);
      }
    }

    var builder = buildersById[routineId];
    var freshItems = [];
    var usedPrompts = Object.create(null);
    for (var i = 0; i < 3; i++) {
      var built = null;
      for (var attempt = 0; attempt < 24; attempt++) {
        var cand = builder.apply(null, sampleArgs(i));
        if (!usedPrompts[cand.prompt] && (attempt > 12 || !knownPrompts[cand.prompt])) {
          built = cand;
          break;
        }
      }
      if (!built) built = builder.apply(null, sampleArgs(i));
      usedPrompts[built.prompt] = true;
      built.id = routineId + '-fresh-' + seed + '-' + (i + 1);
      built.answer = String(built.answer);
      if (built.step && ((seed + i) % 2)) built.step.choices.reverse();
      if (built.step && built.step.match === built.answer) built.step.match = '';
      registerFreshDrawing(built.id, built.draw);
      delete built.draw;
      freshItems.push(built);
    }
    return { routineId: routineId, seed: seed, items: freshItems };
  }

  var api = { routines: routines, visual: visual, buildCompletion: buildCompletion, generateFreshPractice: generateFreshPractice, studioForRoutine: studioForRoutine, STUDIO_BY_ROUTINE: STUDIO_BY_ROUTINE };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketMathRoutines = api;
})(typeof window === 'object' ? window : globalThis);
