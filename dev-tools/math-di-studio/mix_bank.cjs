'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {worked}=require('./paths.cjs');

// Each row of three calculations is a different round. The positions are a short
// question, a story and a reserve question used after teaching help. Numbers in
// prompts come from the same quantities as the picture and equation.
const contexts={
 parts:[
  '8:2 9:6 7:3   9:5 7:4 10:8   6:4 10:7 8:3',
  'Split [a] into [b] and □.',
  ['There are [a] brushes. Put [b] in water. How many stay dry?',
   'A rack holds [a] hats. Take [b] away. How many remain?',
   'Of [a] drumsticks, [b] are blue. How many are other colors?'],
  '[a] counters. Cover [b]. How many still show?',
  'Keep track of which part you moved. Which part do you need to count?',
  'How could you put the two parts back together to check?'],
 ten:[
  '10:4 10:7 10:2   10:8 10:5 10:9   10:6 10:3 10:10',
  '10 − [b] = □',
  ['A book holds 10 photos. It has [b]. How many more fit?',
   'A team needs 10 people. It has [b]. How many more people does it need?',
   'A row has 10 hooks. Coats cover [b] hooks. How many are free?'],
  'A ten-frame has [b] dots. How many spaces are open?',
  'Picture two rows of five. Which spaces still need a dot?',
  'How can you show that the two parts make exactly ten?'],
 teen:[
  '10:2 10:8 10:5   10:7 10:4 10:9   10:6 10:3 10:1',
  'Write the number with 1 ten and [b] ones.',
  ['A pack has 10 clips. Add [b] more clips. How many in all?',
   'A row has 10 seats. A bench seats [b] more. How many places to sit?',
   'You have one roll of 10 stamps and [b] loose stamps. How many stamps?'],
  'Start at 10. Count on [b]. Where do you stop?',
  'Keep the group of ten together. Count on for the loose ones.',
  'Where do you see the ten in your answer?'],
 bridge:[
  '7:8 6:6 9:8   8:7 7:5 6:7   9:9 8:5 7:7',
  'Find the sum of [a] and [b].',
  ['There are [a] keys in a bowl. Add [b] more. How many keys now?',
   'One side of a path has [a] lamps. The other has [b]. How many lamps?',
   'A tray holds [a] red cups and [b] green cups. How many cups in all?'],
  'Add [a] and [b]. What is the total?',
  'How many from the second set would complete a ten? Keep the rest.',
  'Which ones went into the ten and which stayed outside?'],
 back:[
  '14:7 17:9 12:8   13:8 15:7 16:9   15:6 12:5 14:8',
  'Take [b] away from [a]. How many remain?',
  ['There are [a] stickers. Use [b] of them. How many are left?',
   'A shelf has [a] games. We lend [b]. How many games stay on the shelf?',
   'Of [a] birds in a tree, [b] fly away. How many stay?'],
  '[a] − [b] = □',
  'Remove the loose ones to get to ten. How much more must you remove?',
  'Which two amounts did you take away in all?'],
 trade:[
  '34:8 25:9 47:6   57:8 39:6 28:7   48:6 66:5 39:7',
  '[a] + [b]',
  ['A band has [a] members. Another [b] join. How many members now?',
   'We made [a] cards yesterday and [b] today. How many cards did we make?',
   'A tree has [a] lights. We add [b] lights. How many lights now?'],
  'Add [b] ones to [a]. What is the new number?',
  'Combine the loose ones. Can you trade ten ones for a new bundle?',
  'What happened to the number of bundles when you regrouped?'],
 groups:[
  '3:6 4:7 5:4   5:7 6:4 4:5   4:8 3:7 6:5',
  '[a] rows of [b]. How many in all?',
  ['Each of [a] boxes holds [b] markers. How many markers in all?',
   'There are [a] teams with [b] runners each. How many runners?',
   'We put [b] rolls on each of [a] trays. How many rolls did we use?'],
  'Find the total in [a] groups of [b].',
  'Draw a loop for every group. Put the same number inside each loop.',
  'Which number did you add repeatedly and how many times?'],
 share:[
  '18:3 28:4 20:5   35:5 24:6 24:4   32:4 21:3 30:6',
  'Share [a] equally among [b]. How many each?',
  ['Split [a] beads equally among [b] makers. How many per maker?',
   'Put [a] books equally on [b] shelves. How many on each shelf?',
   'Deal [a] tiles equally to [b] players. How many tiles per player?'],
  '[a] ÷ [b] = □',
  'Make one space for each share. Give one object to every space each time.',
  'How can you check that all the shares use the whole amount?'],
 half:[
  '16:2 22:2 12:2   18:2 14:2 26:2   20:2 24:2 10:2',
  'Find 1/2 of [a].',
  ['Half of [a] balloons are gold. How many are gold?',
   'A tent has [a] stakes. Half are in the ground. How many are in the ground?',
   'A basket has [a] pears. We use half. How many do we use?'],
  'Make 2 equal piles from [a]. How many are in one pile?',
  'Split the whole into two equal parts. Count just one part.',
  'What do you get when you double your answer?'],
 tenths:[
  '8:10 2:10 6:10   4:10 7:10 3:10   9:10 5:10 1:10',
  '[a] tenths = □%',
  ['A path is [d] complete. What percent of the path is complete?',
   'A jug is [d] full. What percent of its capacity is filled?',
   'A class has read [d] of a book. What percent has it read?'],
  'Shade [a] of 10 equal columns. What percent is shaded?',
  'Picture 100 squares in ten equal columns. Count ten squares per column.',
  'Why does each tenth represent ten percent?'],
 story:[
  '15:8 14:6 12:6   13:5 16:9 18:9   17:9 12:7 14:8',
  'Start with [b]. Add some to get [a]. How many did you add?',
  ['We started with [b] tents. More went up. Now there are [a]. How many went up later?',
   'A bus had [b] riders. Some got on. Now it has [a]. How many got on?',
   'We had [b] pots and made more. We have [a] now. How many did we make?'],
  '[b] dots become [a] dots. How many dots were added?',
  'Name the starting part and the final total. Find the part that joined.',
  'Does adding your answer to the start give the final total?'],
 box:[
  '14:5 15:7 16:9   12:8 17:9 13:7   16:7 14:8 15:7',
  '[a] = [b] + □',
  ['A bag and [b] loose shells make [a] shells. How many are in the bag?',
   'There are [a] cakes. We see [b]. The rest are under a lid. How many are under it?',
   'Two teams have [a] players in all. One team has [b]. How many are on the other team?'],
  '[a] = □ + [b]',
  'Find the whole. Cover the known part to see the missing part.',
  'What happens when you put your answer in place of the box?'],
 line:[
  '2:4 4:5 3:4   5:3 1:6 6:4   3:5 2:7 4:6',
  'Start on [a]. Jump right [b] spaces. Where do you land?',
  ['A token starts on [a]. Move it [b] spaces forward. What number is it on?',
   'A frog starts at [a] on a number line. It jumps [b] spaces right. Where is it?',
   'A counter is on [a]. Slide it [b] spaces to the right. Which number is under it?'],
  'Count [b] numbers after [a]. What is the last number?',
  'Hold the start still. Say one only when you reach the next mark.',
  'How did you count the spaces between the numbers?'],
 columns:[
  '24:32 43:14 31:27   35:23 52:17 23:45   51:28 34:25 42:16',
  '[a] + [b]',
  ['One field has [a] players and another has [b]. How many players in all?',
   'We have [a] short sticks and [b] long sticks. How many sticks altogether?',
   'The choir has [a] children and [b] adults. How many singers in all?'],
  'Combine [a] and [b]. What is the sum?',
  'Put the tens together and the loose ones together. Keep their places.',
  'What does each digit in the sum stand for?'],
 unbundle:[
  '43:8 52:7 61:6   31:8 64:7 53:9   72:9 41:5 32:6',
  '[a] − [b]',
  ['We have [a] sheets. We cut up [b]. How many whole sheets remain?',
   'A roll has [a] labels. We use [b]. How many are left on the roll?',
   'A class has [a] balls. It lends [b]. How many balls does it still have?'],
  'Subtract [b] from [a].',
  'Open one ten. Remember to change both the tens and the loose ones.',
  'How do you know the exchange kept the original amount?'],
 quarters:[
  '20:4 32:4 16:4   24:4 36:4 44:4   40:4 28:4 48:4',
  'Find 1/4 of [a].',
  ['A quarter of [a] tickets are for adults. How many adult tickets?',
   'We pack one quarter of [a] books. How many books do we pack?',
   'One quarter of [a] trees bear fruit. How many trees bear fruit?'],
  'Share [a] into 4 equal groups. How many are in one quarter?',
  'Make four equal groups. Look at just one of them.',
  'How can you use four copies of your answer to check?'],
 fraction:[
  '5:3 8:2 6:3   9:2 7:3 4:2   8:3 6:2 7:2',
  'Find [b]/4 of [w].',
  ['We color [b]/4 of [w] stars. How many stars do we color?',
   'A club has [w] members. Today [b]/4 attend. How many attend?',
   'Of [w] coins, [b]/4 are silver. How many are silver?'],
  'Split [w] into 4 equal parts. How many are in [b] parts?',
  'Find one quarter first. Then count the requested number of equal parts.',
  'Which number tells how many quarters to include?'],
 factor:[
  '20:4 24:3 12:4   28:7 30:5 14:2   15:5 36:6 40:5',
  '[a] = [b] × □',
  ['Split [a] jars evenly among [b] cartons. How many jars go in each carton?',
   'A display has [b] equal rows and [a] photos. How many photos in a row?',
   'A worker packs [a] pens in [b] equal sets. How many pens in one set?'],
  '□ × [b] = [a]',
  'Which factor is known? Share the product into that many equal groups.',
  'How can you test your factor by multiplying?'],
 count:[
  '2:1 6:1 1:1   4:1 8:1 3:1   5:1 7:1 9:1',
  'What number comes just after [a]?',
  ['You have [a] tickets. You get one more. How many tickets now?',
   'A row has [a] chairs. Add one chair. How many chairs now?',
   'You count [a] shells and find one more. How many are there now?'],
  'What is one more than [a]?',
  'Point to the starting number. Move just one space to the right.',
  'Where did you start and which number came next?']
};

const operators={
 parts:'−',ten:'−',teen:'+',bridge:'+',back:'−',trade:'+',groups:'×',share:'÷',
 half:'÷',tenths:'×',story:'−',box:'−',line:'+',columns:'+',unbundle:'−',
 quarters:'÷',fraction:'×',factor:'÷',count:'+'
};
function makeBank(lessons){
 const skills={},seen=new Set();
 for(const l of lessons){
  for(const x of [l,l.follow].filter(Boolean)){
   for(const c of [...x.items,x.solo])seen.add(c.q.replace('__','□'));
   seen.add(x.story);seen.add(x.later?.question);
  }
  for(const p of l.paths||[])for(const c of p.cards)seen.add(c.q);
 }
 for(const l of [...lessons,{id:'count',title:'Count on by one'}]){
  const {id,title}=l;
  if(!contexts[id]){skills[id]=require('./skill_adapter.cjs').adaptedMixSkill(l,seen);continue}
  const [values,short,stories,returning,hint,ask]=contexts[id];
  const op=operators[id];
  const sets=[[],[],[]];
  for(const [i,code] of values.trim().split(/\s+/).entries()){
   const [a,b]=code.split(':').map(Number),slot=Math.floor(i/3);
   const n={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
   const words={a,b,d:(a/10).toFixed(1),w:a*4};
   const q=[short,stories[slot],returning][i%3].replace(/\[(\w)\]/g,(_,key)=>words[key]);
   assert(!seen.has(q)&&!/\[|undefined/.test(q),id+' repeated or invalid practice item '+q);
   seen.add(q);
   const c=worked(id==='count'?'line':id,[q,n,a+' '+op+' '+b],hint);
   if(id==='factor')c.caption=b+' × '+n+' = '+a+'. The missing factor is '+n+'.';
   if(id==='fraction')c.proof=(a*4)+' ÷ 4 = '+a+' · '+a+' × '+b+' = '+n;
   if(id==='tenths')c.proof=a+' tenths = '+n+' hundredths = '+n+'%';
   sets[slot].push(c);
  }
  assert(sets.every(s=>s.length===3&&new Set(s.map(c=>c.n)).size===3),id+' needs three different answers per round');
  skills[id]={title,ask,sets};
 }
 const key=createHash('sha256').update(JSON.stringify(skills)).digest('hex');
 return {skills,key};
}
module.exports=makeBank;
