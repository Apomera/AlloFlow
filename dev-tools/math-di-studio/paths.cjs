'use strict';
// Paired examples vary one important detail. Keep the written assessment prompts out of this bank.
// Each row has a title, a numerical pattern worth asking about, an interview question,
// a model to say aloud and four examples. The builder interleaves an earlier skill before the last one.
const bank={
 parts:[
  ['Moved or left?', 'the amount moved', 'Which objects does the question ask you to count?',
   'I slide the named group away. I count the objects that stayed. I can add both groups to check.',
   ['From 9 buttons, move 3. How many stay?',6,'9 − 3'],
   ['From 9 buttons, move 4. How many stay?',5,'9 − 4'],
   ['Put 3 of 10 cubes in a bag. How many are outside?',7,'10 − 3'],
   ['A team had 7 flags. It gave away 3. How many does it still have?',4,'7 − 3']],
  ['Whole or part?', 'the starting total', 'Does the number you said count the whole set or just one part?',
   'I draw a loop around the whole set. I cover one part, then count only what I can still see.',
   ['There are 6 cups. Cover 2. How many show?',4,'6 − 2'],
   ['There are 7 cups. Cover 2. How many show?',5,'7 − 2'],
   ['There are 9 seeds. Plant 1. How many are still in the packet?',8,'9 − 1'],
   ['A puzzle has 10 pieces. Four are in place. How many still need a place?',6,'10 − 4']]
 ],
 ten:[
  ['Filled or empty?', 'the number of filled spaces', 'Which spaces still need a counter?',
   'I fill a frame with two rows of five. I touch each empty space once to find the missing part.',
   ['A ten-frame has 3 dots. How many spaces are empty?',7,'10 − 3'],
   ['A ten-frame has 4 dots. How many spaces are empty?',6,'10 − 4'],
   ['There are 7 passengers and 10 seats. How many free seats?',3,'10 − 7'],
   ['A card holds 10 stamps. It has 2. How many more stamps fit?',8,'10 − 2']],
  ['Stop at ten', 'the total of ten', 'Which number tells how many you added?',
   'I start at the number already there. I raise one finger for each new count until ten. A full row needs zero more.',
   ['The row holds 10. It has 9. How many more fit?',1,'10 − 9'],
   ['The row holds 10. It has 10. How many more fit?',0,'10 − 10'],
   ['You have 6 points. How many more to reach 10?',4,'10 − 6'],
   ['A set needs 10 pencils. Five are ready. How many are missing?',5,'10 − 5']]
 ],
 teen:[
  ['Keep the full ten', 'only the loose ones', 'Where is the group of ten in your answer?',
   'I keep the packet closed and count it as ten. Each loose one takes me one number past ten.',
   ['One pack of 10 and 4 loose cards. How many cards?',14,'10 + 4'],
   ['One pack of 10 and 5 loose cards. How many cards?',15,'10 + 5'],
   ['A full ten-frame and 2 extra counters. How many in all?',12,'10 + 2'],
   ['A string has 10 beads. You add 6. How many beads are on it now?',16,'10 + 6']],
  ['Count the extras', 'ten alone', 'Which ones are outside the bundle?',
   'I start with ten. With no extras I stop. For each extra object I say one new number.',
   ['A bundle holds 10 sticks. No loose sticks. How many in all?',10,'10 + 0'],
   ['A bundle holds 10 sticks. One loose stick. How many in all?',11,'10 + 1'],
   ['A box of 10 markers and 3 more. How many markers?',13,'10 + 3'],
   ['Ten people sit and 8 stand. How many people are there?',18,'10 + 8']]
 ],
 bridge:[
  ['Finish the addition', '10, the capacity of the frame', 'When the frame is full, what is still outside?',
   'I fill the empty spaces with part of the second group. I count on from ten using only the counters still outside.',
   ['8 counters and 2 more. How many in all?',10,'8 + 2'],
   ['8 counters and 6 more. How many in all?',14,'8 + 6'],
   ['7 blue tiles and 5 gold tiles. How many tiles?',12,'7 + 5'],
   ['A choir has 9 singers. Eight join. How many singers now?',17,'9 + 8']],
  ['Keep both parts', 'only the ones outside the full ten', 'What quantity does the full frame stand for?',
   'I circle the ten. I say ten first and then count the extras. My total includes both the circle and the extras.',
   ['7 red counters plus 8 yellow. How many counters?',15,'7 + 8'],
   ['7 red counters plus 9 yellow. How many counters?',16,'7 + 9'],
   ['6 shells and 8 more. How many shells?',14,'6 + 8'],
   ['One shelf holds 8 books. The other holds 9. How many books in all?',17,'8 + 9']]
 ],
 back:[
  ['Continue past ten', '10, the first stopping point', 'How much of the amount to take away is still left to remove?',
   'I remove the loose ones first. I cross that part off the amount to remove. I take the rest from ten.',
   ['13 counters. Remove 3. How many stay?',10,'13 − 3'],
   ['13 counters. Remove 5. How many stay?',8,'13 − 5'],
   ['14 tiles. Remove 6. How many stay?',8,'14 − 6'],
   ['A case holds 16 balls. Nine roll out. How many stay inside?',7,'16 − 9']],
  ['Removed or remaining?', 'the full amount taken away', 'Which group answers the question after you take some away?',
   'I put the removed group behind a screen. I count the ones left in front. Both groups together must make the start.',
   ['12 counters. Take 7. How many stay?',5,'12 − 7'],
   ['14 counters. Take 7. How many stay?',7,'14 − 7'],
   ['15 flowers. Give away 9. How many remain?',6,'15 − 9'],
   ['A bag held 11 rolls. Four were eaten. How many rolls are left?',7,'11 − 4']]
 ],
 trade:[
  ['Keep the new ten', 'a total ten too small', 'Where did you put the new bundle?',
   'I count the loose ones. If I have ten or more, I trade ten for a bundle. I count the bundles and remaining ones.',
   ['26 cubes and 3 more. How many cubes?',29,'26 + 3'],
   ['26 cubes and 4 more. How many cubes?',30,'26 + 4'],
   ['37 ones plus 6 ones. How many in all?',43,'37 + 6'],
   ['A bus carries 49 people. Another 4 board. How many people now?',53,'49 + 4']],
  ['Read the whole number', 'only the sum of the ones', 'What were the tens doing while you combined the ones?',
   'I keep the tens in their column. I add the ones and bundle ten of them. I name every bundle and every loose one.',
   ['17 blocks and 5 more. How many blocks?',22,'17 + 5'],
   ['37 blocks and 5 more. How many blocks?',42,'37 + 5'],
   ['Add 8 stickers to 46. How many stickers?',54,'46 + 8'],
   ['There are 58 birds by the pond and 6 in a tree. How many birds altogether?',64,'58 + 6']]
 ],
 groups:[
  ['Repeat the row', 'the two factors added together', 'How many times does the size of one row repeat?',
   'I make one row. I make another row the same size. I add the size of one row once for every row.',
   ['2 rows of 6 dots. How many dots?',12,'2 × 6'],
   ['3 rows of 6 dots. How many dots?',18,'3 × 6'],
   ['4 trays with 5 cups each. How many cups?',20,'4 × 5'],
   ['Six teams have 4 runners each. How many runners altogether?',24,'6 × 4']],
  ['One row or all rows?', 'the size of one row', 'Does your number tell about one group or all of them?',
   'I mark each group as I count it. I stop once every group has been counted.',
   ['One bag holds 7 beads. How many beads?',7,'1 × 7'],
   ['Two bags each hold 7 beads. How many beads?',14,'2 × 7'],
   ['Three plates each hold 4 slices. How many slices?',12,'3 × 4'],
   ['Five shelves each hold 6 books. How many books are on the shelves?',30,'5 × 6']]
 ],
 share:[
  ['Count one share', 'the number of groups', 'Which number tells how many people share, and which tells how many each gets?',
   'I set out one mat for each person. I deal equally, then count the objects on one mat.',
   ['12 cards shared by 3 players. How many each?',4,'12 ÷ 3'],
   ['12 cards shared by 4 players. How many each?',3,'12 ÷ 4'],
   ['18 pencils shared across 3 desks. How many per desk?',6,'18 ÷ 3'],
   ['Four friends share 28 grapes equally. How many grapes does each friend get?',7,'28 ÷ 4']],
  ['Use up the whole', 'the whole set before sharing', 'How can you use equal shares to rebuild the whole?',
   'I share one round at a time until nothing is left. I multiply the number of groups by the size of one group to check.',
   ['6 tokens in 2 equal piles. How many per pile?',3,'6 ÷ 2'],
   ['8 tokens in 2 equal piles. How many per pile?',4,'8 ÷ 2'],
   ['24 stamps go on 4 pages equally. How many per page?',6,'24 ÷ 4'],
   ['Five tables share 35 cups equally. How many cups per table?',7,'35 ÷ 5']]
 ],
 half:[
  ['Find just one half', 'the entire set', 'Which equal group is one half?',
   'I split the whole into two equal rows. I cover one row. The row I can see is one half.',
   ['Share 8 buttons in half. How many in one half?',4,'8 ÷ 2'],
   ['Share 12 buttons in half. How many in one half?',6,'12 ÷ 2'],
   ['Half of 14 socks are blue. How many are blue?',7,'14 ÷ 2'],
   ['A class made 30 cards and sent half. How many cards did it send?',15,'30 ÷ 2']],
  ['Two groups, how many in each?', 'the number of equal halves', 'If the whole changes, does one half stay the same size?',
   'Two tells how many groups to make. I share all the objects and count one group. I double that count to check.',
   ['Split 6 counters into 2 equal sets. How many per set?',3,'6 ÷ 2'],
   ['Split 16 counters into 2 equal sets. How many per set?',8,'16 ÷ 2'],
   ['Two players share 18 cards equally. How many each?',9,'18 ÷ 2'],
   ['Half of 28 seats are full. How many seats are full?',14,'28 ÷ 2']]
 ],
 tenths:[
  ['From tenths to hundredths', 'the count of tenths', 'How many little squares does one whole column cover?',
   'I shade columns of a hundred grid. Each column covers ten squares. Percent tells how many squares out of a hundred.',
   ['Shade 1 full column of 10 equal columns. What percent is shaded?',10,'1 × 10'],
   ['Shade 3 full columns of 10 equal columns. What percent is shaded?',30,'3 × 10'],
   ['A strip is 0.7 full. What percent is full?',70,'7 × 10'],
   ['A tank is filled to 0.4 of its capacity. What percent is full?',40,'4 × 10']],
  ['Shaded or unshaded?', 'the percent of the other part', 'Which part of the whole does the question name?',
   'I point to the part named in the question. The two parts together cover one hundred squares.',
   ['A ten-column grid has 2 columns shaded. What percent is shaded?',20,'2 × 10'],
   ['A ten-column grid has 2 columns shaded. What percent is unshaded?',80,'100 − 20'],
   ['A page is 0.6 painted. What percent is painted?',60,'6 × 10'],
   ['A download is 0.9 complete. What percent is still missing?',10,'100 − 90']]
 ],
 story:[
  ['End or change?', 'the final total', 'Which number describes everyone at the end?',
   'I draw the final group. I cover the ones already there at the start. The part left shows who arrived.',
   ['4 skaters start. Now there are 10. How many joined?',6,'10 − 4'],
   ['4 skaters start. Now there are 13. How many joined?',9,'13 − 4'],
   ['A bag held 6 beads. Now it holds 14. How many were added?',8,'14 − 6'],
   ['A bus had 9 riders. Some got on and nobody left. Now there are 20 riders. How many got on?',11,'20 − 9']],
  ['Start or change?', 'the starting amount', 'Which part was there before anything happened?',
   'I mark the starting amount on a strip. I extend it to the end amount. I measure only the extension.',
   ['Three flowers were open. Now 12 are open. How many more opened?',9,'12 − 3'],
   ['Seven flowers were open. Now 12 are open. How many more opened?',5,'12 − 7'],
   ['You had 8 cards. After getting some you have 11. How many did you get?',3,'11 − 8'],
   ['A club began with 12 members. Only new members joined. Now there are 19. How many joined?',7,'19 − 12']]
 ],
 box:[
  ['Locate the total', 'the total on the other side', 'Which side gives the value of the whole?',
   'I mark the whole and the known part. I subtract the known part, then check that both sides have equal value.',
   ['□ + 4 = 11. What goes in the box?',7,'11 − 4'],
   ['□ + 4 = 14. What goes in the box?',10,'14 − 4'],
   ['16 = 5 + □. Find the missing part.',11,'16 − 5'],
   ['A hidden pile and 9 loose stones make 21. How many stones are hidden?',12,'21 − 9']],
  ['Check the unknown', 'the given part', 'What number would make both sides equal when you put it in the box?',
   'I try the missing number in the box. I add the two parts. I compare the result with the total.',
   ['6 + □ = 16. Fill the box.',10,'16 − 6'],
   ['8 + □ = 16. Fill the box.',8,'16 − 8'],
   ['17 = □ + 6. Fill the box.',11,'17 − 6'],
   ['Some tickets and 7 more make 20 tickets. How many were there at first?',13,'20 − 7']]
 ],
 line:[
  ['Count the spaces', 'one less than the landing number', 'Where are you before the first jump?',
   'I put a finger at the start. I say one after crossing the first space. I count each space once.',
   ['Start at 4. Move 0 spaces right. Where are you?',4,'4 + 0'],
   ['Start at 4. Move 1 space right. Where are you?',5,'4 + 1'],
   ['Start at 2. Jump right 5 spaces. Where do you land?',7,'2 + 5'],
   ['A counter starts on square 6 and moves forward 4 spaces. What square does it reach?',10,'6 + 4']],
  ['Keep the starting point', 'the jump count alone', 'Where will the same jumps land from a different start?',
   'I touch the starting mark. I move right from there and read the number under my last landing.',
   ['Start at 0. Jump right 3. Where do you land?',3,'0 + 3'],
   ['Start at 5. Jump right 3. Where do you land?',8,'5 + 3'],
   ['Start at 1. Jump right 5. Where do you land?',6,'1 + 5'],
   ['A lift starts on floor 3 and goes up 6 floors. Which floor is it on?',9,'3 + 6']]
 ],
 columns:[
  ['Keep the tens column', 'the sum of the ones alone', 'What is the value of the digit to the left of the ones?',
   'I add ones to ones, then tens to tens. Each ten stands for ten ones. I read both places together.',
   ['21 plus 5. What is the total?',26,'21 + 5'],
   ['21 plus 25. What is the total?',46,'21 + 25'],
   ['Join 32 and 16. What is the sum?',48,'32 + 16'],
   ['A store sold 43 red pens and 26 green pens. How many pens were sold?',69,'43 + 26']],
  ['Include the ones', 'the value of the tens with zero ones', 'Which loose ones are still beside the bundles?',
   'I combine bundles, then collect all the single pieces. I use a zero only when no single pieces remain.',
   ['30 and 20 more. How many in all?',50,'30 + 20'],
   ['30 and 24 more. How many in all?',54,'30 + 24'],
   ['42 plus 15. What is the total?',57,'42 + 15'],
   ['A cook has 21 small rolls and 37 large rolls. How many rolls in all?',58,'21 + 37']]
 ],
 unbundle:[
  ['Remove the opened ten', 'a result ten too large', 'After opening a ten, how many unopened bundles are left?',
   'I check for enough loose ones. If I need more, I open one bundle and cross it out. My total stays the same until I subtract.',
   ['33 sticks. Remove 3. How many remain?',30,'33 − 3'],
   ['33 sticks. Remove 4. How many remain?',29,'33 − 4'],
   ['Take 8 from 51. How many are left?',43,'51 − 8'],
   ['There were 64 balloons. Nine popped. How many are still inflated?',55,'64 − 9']],
  ['Subtract in order', 'the tens kept with the ones subtracted in reverse', 'If you need more loose ones, what can you exchange?',
   'I keep the starting amount in place. When I need more ones, I open a ten. Now I can take away the requested ones.',
   ['42 counters. Take away 2. How many remain?',40,'42 − 2'],
   ['42 counters. Take away 6. How many remain?',36,'42 − 6'],
   ['Take 7 from 53. How many remain?',46,'53 − 7'],
   ['A book has 71 pages. You read 5. How many pages remain?',66,'71 − 5']]
 ],
 quarters:[
  ['A half or a quarter?', 'the size of one half', 'How many equal parts does a quarter require?',
   'For halves I make two equal groups. For quarters I split each half in half again. Four matching groups make the whole.',
   ['What is one half of 12 tiles?',6,'12 ÷ 2'],
   ['What is one quarter of 12 tiles?',3,'12 ÷ 4'],
   ['Share 20 cards in quarters. How many per quarter?',5,'20 ÷ 4'],
   ['One quarter of 36 windows are open. How many are open?',9,'36 ÷ 4']],
  ['Count inside one part', 'the count of four groups', 'Does four tell the number of piles or the size of each pile?',
   'I put out four mats. I share the objects equally. The number on a single mat is one quarter of the set.',
   ['Four equal piles share 8 counters. How many per pile?',2,'8 ÷ 4'],
   ['Four equal piles share 24 counters. How many per pile?',6,'24 ÷ 4'],
   ['Divide a set of 32 beads into four equal shares. How many per share?',8,'32 ÷ 4'],
   ['A group planted 44 trees. One quarter are oaks. How many oaks?',11,'44 ÷ 4']]
 ],
 fraction:[
  ['Select enough quarters', 'one quarter of the set', 'How many equal parts do you need to count?',
   'I find one quarter first. I mark a row for each quarter named, then count the objects in all the marked rows.',
   ['One quarter of 20 beads. How many beads?',5,'20 ÷ 4'],
   ['Three quarters of 20 beads. How many beads?',15,'5 × 3'],
   ['Select two of four equal parts of 36. How many objects are selected?',18,'9 × 2'],
   ['Three quarters of 40 tickets were sold. How many tickets sold?',30,'10 × 3']],
  ['Separate part and whole', 'the size of the whole set', 'Which rows do you leave out of the count?',
   'I make four equal rows. I cover every row I do not need. I count only the visible rows.',
   ['All four quarters of a 16-piece set. How many pieces?',16,'4 × 4'],
   ['Three quarters of a 16-piece set. How many pieces?',12,'4 × 3'],
   ['Choose two quarters of 40 counters. How many are chosen?',20,'10 × 2'],
   ['A farm grew 48 pumpkins. Three quarters were sold. How many were sold?',36,'12 × 3']]
 ],
 factor:[
  ['Product or factor?', 'the product', 'Which number gives the total in the array?',
   'I use the total to build equal rows. I count one row, then multiply to check my missing number.',
   ['3 times a number is 18. What is the number?',6,'18 ÷ 3'],
   ['3 times a number is 21. What is the number?',7,'21 ÷ 3'],
   ['4 × □ = 24. Fill the box.',6,'24 ÷ 4'],
   ['Five boxes contain 40 mugs in equal groups. How many mugs fit in each box?',8,'40 ÷ 5']],
  ['Find the other dimension', 'the known factor', 'Does the known number name the rows or how many go in each row?',
   'I keep the total fixed. If I make more equal rows, each row gets fewer objects. The row length fills the box.',
   ['2 × □ = 18. Fill the box.',9,'18 ÷ 2'],
   ['6 × □ = 18. Fill the box.',3,'18 ÷ 6'],
   ['7 × □ = 28. Fill the box.',4,'28 ÷ 7'],
   ['A hall seats 32 people in 4 equal rows. How many seats per row?',8,'32 ÷ 4']]
 ]
};

// Use only after the learner has had a chance to explain the difference.
const contrasts={
 parts:['We moved one more button from the same nine. One fewer stayed.',
  'We covered two both times. Starting with one more cup left one more showing.'],
 ten:['One more filled space means one fewer empty space. The frame still holds ten.',
  'The last object filled the last space. A full row has zero spaces left.'],
 teen:['We kept the same pack of ten. One extra loose card changed fourteen to fifteen.',
  'The bundle stayed closed. One loose stick changed ten to eleven.'],
 bridge:['Both frames needed two. With six more, four stayed outside the full frame.',
  'Both totals include a ten. Increasing the second group by one changed fifteen to sixteen.'],
 back:['Both start at thirteen. Removing five takes us two steps beyond ten.',
  'We removed seven both times. Two extra counters at the start left two more at the end.'],
 trade:['Nine loose ones stay loose. One more makes a full bundle and leaves zero loose ones.',
  'Both sums have two loose ones. Two more tens at the start add twenty to the total.'],
 groups:['Each row still has six dots. An extra row adds six dots.',
  'Seven counts one bag. A second equal bag doubles the count.'],
 share:['We shared the same twelve cards. Four players each get one fewer card than three players do.',
  'Two extra tokens give one more to each of the two piles.'],
 half:['Four extra buttons split between two equal groups add two to each group.',
  'There are two groups both times. The larger set puts five more in each group.'],
 tenths:['Each new column adds ten squares. Two more columns take us from ten to thirty percent.',
  'The grid stayed the same. The shaded 20% and the unshaded 80% together make 100%.'],
 story:['Four skaters started each time. Three more at the end means three more joined.',
  'Both end with twelve flowers. Four more open at the start means four fewer had to open.'],
 box:['The known part stayed four. The total grew by three, so the missing part grew by three.',
  'The total stayed sixteen. Raising the known part by two lowered the missing part by two.'],
 line:['Standing on four takes zero jumps. The first jump lands on five.',
  'Both moves use three jumps. Starting five spaces farther right ends five spaces farther right.'],
 columns:['The five ones stayed the same. The second example adds two more tens.',
  'Both sums have five tens. Four loose ones change fifty to fifty-four.'],
 unbundle:['Three loose ones were enough for the first problem. To remove four, we had to open a ten.',
  'Removing two leaves four tens. Removing four more leaves three tens and six ones.'],
 quarters:['The same twelve tiles make two groups of six or four groups of three.',
  'We still make four piles. Sixteen extra counters give four more to each pile.'],
 fraction:['Each quarter has five beads. Choosing three rows gives three groups of five.',
  'Each row has four pieces. Leaving one row out takes four away from the whole.'],
 factor:['Both arrays have three rows. Three more objects add one to each row.',
  'The total stayed eighteen. With six rows instead of two, each row holds three instead of nine.']
};

// Build the two response predictions per assessment item. Ambiguous values never select a path.
function predict(id,item){
 const [,a,b]=item.visual,n=item.n;
 switch(id){
 case 'parts':return [a,a+b];
 case 'ten':return [a,10];
 case 'teen':return [b,10];
 case 'bridge':return [10,n-10];
 case 'back':return [10,10+b-n];
 case 'trade':return [n-10,b];
 case 'groups':return [a+b,b];
 case 'share':return [a,a*b];
 case 'half':return [a*b,2];
 case 'tenths':return [a,100-n];
 case 'story':return [a+b,a];
 case 'box':return [a+b,a];
 case 'line':return [n-1,b];
 case 'columns':return [n%10,n-n%10];
 case 'unbundle':return [n+10,20*a-n];
 case 'quarters':return [2*b,4];
 case 'fraction':return [b,4*b];
 case 'factor':return [a*b,a];
 default:throw Error(id);
 }
}
// Derive the picture from the worked calculation and check the answer independently.
function worked(id,[q,n,expr],hint){
 const [left,op,right]=expr.split(' '),a=Number(left),b=Number(right);
 const result={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
 if(!Number.isSafeInteger(n)||result!==n)throw Error('Check '+q);
 const c={q,n,proof:expr+' = '+n,hint};
 const card=(visual,caption)=>({...c,visual,caption,moved:true});
 switch(id){
 case 'parts':return card(['dots',b,n],b+' moved aside. '+n+' remain.');
 case 'ten':return card(['frame',b,0],b+' filled. '+n+' empty.');
 case 'teen':return card(['frame',10,b],b?'Start at ten and count '+b+' more.':'One full ten with no extras makes ten.');
 case 'bridge':return card(['frame',10,n-10,a],'Move '+(10-a)+' to fill ten. '+(n===10?'None are left outside.':(n-10)+' stay outside.'));
 case 'back':return card(['frame',n,0],'Remove '+(a-10)+' to reach ten. '+(n===10?'Stop there.':'Remove another '+(10-n)+'.'));
 case 'line':return card(['line',a,b],b?'Start at '+a+'. Move '+b+(b===1?' space':' spaces')+' to reach '+n+'.':'Zero jumps. Stay at '+a+'.');
 case 'trade':case 'columns':{
  const units=a%10+b%10;
  const label=units>=10?units+' ones make one new ten with '+(units-10)+' left. ':units+' loose ones. ';
  return card(['trade',Math.floor(n/10),n%10],label+'There are '+Math.floor(n/10)+' tens in all.');
 }
 case 'unbundle':return card(['trade',Math.floor(n/10),n%10],a%10>=b?'There are enough loose ones.':
  'Open one ten. '+(a%10+10)+' loose ones minus '+b+' leaves '+n%10+' ones.');
 case 'tenths':return card(['grid',n/10,10],'The requested part covers '+n+' of 100 squares, or '+n+'%.');
 case 'story':case 'box':return card(['parts',b,n],b+' + '+n+' = '+a+'. Both parts make the whole.');
 case 'fraction':{
  const size=op==='÷'?n:a,take=op==='÷'?1:b;
  return card(['fraction',4,size,take],'One quarter is '+size+'. Count '+take+(take===1?' row.':' rows.'));
 }
 case 'groups':return card(['array',a,b],a+(a===1?' row':' rows')+' with '+b+' in each.');
 default:return card(['array',b,n],b+' groups of '+n+' make '+a+'. Count one group.');
 }
}
function compile(l,lessons){
 if(!bank[l.id])return require('./skill_adapter.cjs').adaptedPaths(l,lessons);
 return bank[l.id].map(([title,match,ask,model,...examples],i)=>{
  const prior=lessons.find(x=>x.id===l.prior);
  const older=prior&&(i?prior.model:prior.guide);
  const mix=older?{q:older.q.replace('__','□'),n:older.n,proof:older.model,hint:older.steps[0].repair,visual:older.visual}:
   i?{q:'What number comes just after 3?',n:4,proof:'Count 2, 3, 4.',hint:'Count forward one step.'}:
   {q:'Count two pairs of dots. How many dots?',n:4,proof:'2 + 2 = 4',hint:'Count two dots, then count two more.'};
  const cards=examples.map(example=>worked(l.id,example,ask));
  cards[1].contrast=contrasts[l.id][i];
  cards.splice(3,0,mix);
  const values=l.items.map(x=>{
   const pair=predict(l.id,x);
   return pair[0]===pair[1]||pair[i]===x.n?null:pair[i];
  });
  return {title,match,ask,model,cards,values};
 });
}
module.exports=compile;
// Use the same calculation and visual checks for cumulative practice.
module.exports.worked=worked;
