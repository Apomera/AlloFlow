'use strict';
const assert=require('node:assert/strict');
const {make}=require('./lessons.cjs');
const compilePaths=require('./paths.cjs');

// First five codes are the check, next five the delayed review, last one an unscored demonstration.
// The application and later story are each followed by a key and a question about the method.
const bank={
 parts:[
  '81 54 97 62 10:4 76 85 91 53 10:3 10:7',
  'A box has 10 chalk sticks. Six are white. How many are a different color?',4,
  'Which two parts make the original group of ten?',
  'Nine boats are on the lake. Two come back to shore. How many are still out?',7,
  'How could you use both groups to check the starting number?'],
 ten:[
  '6 2 8 10 3 1 7 0 5 9 4',
  'A row needs 10 plants. You put in 3. How many spaces are left?',7,
  'Which spaces would you count on a ten-frame?',
  'Ten tickets were available. Eight were sold. How many are still available?',2,
  'How can you check by adding the two groups?'],
 teen:[
  '6 1 8 3 5 4 9 2 0 7 5',
  'One full box holds 10 pens. There are 9 loose pens. How many in all?',19,
  'How do you keep the ten together when you count?',
  'One shelf has ten bowls. Another has four. How many bowls in all?',14,
  'Where is the group of ten in your answer?'],
 bridge:[
  '94 89 68 79 56 86 78 67 48 92 69',
  'Six red kites are flying. Seven more take off. How many are flying now?',13,
  'How many did you use to complete ten, and how many were left?',
  'A basket holds 8 oranges and 7 apples. How many pieces of fruit are in it?',15,
  'How could you split seven to make a full ten?'],
 back:[
  '39 27 56 18 46 25 29 17 13 45 59',
  'A tray holds 12 cups. Seven are moved to a table. How many remain on the tray?',5,
  'After reaching ten, how many more did you remove?',
  'There are 17 seeds. Eight sprout. How many have yet to sprout?',9,
  'Which two amounts can you take away to remove eight in all?'],
 trade:[
  '16:7 37:4 49:5 65:8 28:2 54:9 29:4 46:6 77:3 18:7 57:6',
  'A bin holds 36 bottles. Five more go in. How many bottles are in the bin?',41,
  'Where did the new bundle of ten come from?',
  'A gallery has 68 drawings. Five more arrive. How many are there now?',73,
  'What happened to the thirteen ones?'],
 groups:[
  '26 37 45 52 64 27 36 56 73 47 65',
  'Seven packets each hold 4 seeds. How many seeds in all?',28,
  'What does each factor tell you about the packets?',
  'A class makes 6 rows of 5 chairs. How many chairs are there?',30,
  'What number repeats once for each row?'],
 share:[
  '26 37 45 63 74 27 36 55 72 48 65',
  'Twenty-four beads are divided equally among six bracelets. How many on each?',4,
  'How many equal groups did you make?',
  'Thirty-five pages are shared equally among seven readers. How many pages per reader?',5,
  'How could you multiply to check the whole?'],
 half:[
  '8 3 10 6 13 5 9 2 12 7 11',
  'A class painted 32 signs. Half show arrows. How many show arrows?',16,
  'How could you show that the two shares are equal?',
  'There are 34 cards. Half are face up. How many are face up?',17,
  'What should happen when you double your answer?'],
 tenths:[
  '4 9 1 6 0 3 8 10 2 7 5',
  'A mural is 0.8 complete. What percent is complete?',80,
  'How many hundredths does each tenth cover?',
  'The gauge reads 0.3 of a full tank. What percent is full?',30,
  'How many squares would you shade on a hundred grid?'],
 story:[
  '47 86 58 75 69 95 57 84 49 78 96',
  'A shelf had 7 books. Some were added. Now it has 18. How many were added?',11,
  'Which quantity is the start and which is the final total?',
  'The club had 13 members. Some joined. It now has 21. How many joined?',8,
  'How could you check your answer using the starting number?'],
 box:[
  '75 46 87 69 58 94 57 89 38 74 76',
  'A number and 9 together make 20. What is the number?',11,
  'What will both sides of the equation equal?',
  'Six plus a hidden number equals 18. What is hidden?',12,
  'How would you substitute the number to check?'],
 line:[
  '14 25 33 46 53 16 24 37 45 31 71',
  'You start on square 1 and move forward 7 spaces. Where do you land?',8,
  'Which square did you reach after one jump?',
  'A marker is on 3. It moves five steps right. What number is it on?',8,
  'What number would you touch before making the first jump?'],
 columns:[
  '12:46 43:25 35:14 62:17 21:32 25:33 54:12 42:36 13:26 31:45 23:35',
  'A basket holds 34 small pears and 23 large pears. How many pears are there?',57,
  'Which digits are you counting as tens?',
  'The library gets 45 picture books and 24 chapter books. How many new books?',69,
  'How do the ones and tens in your answer relate to the two groups?'],
 unbundle:[
  '22:7 41:8 63:5 54:9 72:6 33:6 51:9 42:7 64:8 25:7 73:8',
  'A jar holds 61 buttons. Eight are used. How many buttons remain?',53,
  'What happened to the number of bundles when you opened one?',
  'There were 34 apples. Six were eaten. How many remain?',28,
  'How many loose ones did you have just before subtracting?'],
 quarters:[
  '6 2 9 4 11 3 8 5 12 7 13',
  'There are 56 tiles. A quarter are white. How many white tiles?',14,
  'How many equal groups would cover the whole set?',
  'A tray has 60 cups. One quarter are full. How many are full?',15,
  'How can you check that four copies of your share make sixty?'],
 fraction:[
  '29 3:10 2:11 3:12 2:13 39 2:10 3:11 2:12 3:13 3:14',
  'A team packed 32 bags. Three quarters contain food. How many contain food?',24,
  'How many bags are in one quarter, and how many quarters did you count?',
  'Two quarters of 52 seats are in the shade. How many seats is that?',26,
  'How does your result compare with half the seats?'],
 factor:[
  '26 37 55 63 74 27 36 75 72 48 65',
  'Six equal rows hold 42 chairs. How many chairs are in each row?',7,
  'Which factor did you know and which did you have to find?',
  'Eight equal packs contain 56 cards in total. How many in one pack?',7,
  'What multiplication sentence checks that group size?']
};
function example(id,code,demo=false){
 const x=make(id,code);
 const [,a,b]=x.visual;
 // Alternate the mathematical representation where the domain has few distinct facts.
 switch(id){
 case 'ten':x.q=demo?'10 = '+a+' + __':'__ + '+a+' = 10';break;
 case 'teen':x.q=demo?'One ten and '+b+' ones':b+' + 10';break;
 case 'tenths':x.q=demo?'What percent is 5 tenths?':'What percent is '+(a/10).toFixed(1)+'?';break;
 case 'half':x.q='What is half of '+(2*b)+'?';break;
 case 'quarters':x.q='What is a quarter of '+(4*b)+'?';break;
 case 'story':x.q=a+' fish. Now '+(a+b)+'. How many joined?';break;
 case 'box':x.q=a+' + __ = '+(a+b);break;
 }
 return x;
}
function followup(l,lessons){
 if(!bank[l.id])return require('./skill_adapter.cjs').adaptedFollowup(l,lessons);
 const [codes,story,answer,ask,question,n,prompt]=bank[l.id];
 const examples=codes.split(' ');
 assert.equal(examples.length,11,l.id);
 const solo=example(l.id,examples.pop(),true);
 const items=examples.map(code=>example(l.id,code));
 const prompts=new Set([...l.items,l.solo,l.retest,l.guide,l.model].map(x=>x.q));
 for(const x of [...items,solo]){
  assert(!prompts.has(x.q),l.id+' repeated prompt '+x.q);
  prompts.add(x.q);
  assert.equal(x.steps.at(-1).answer,x.n);
  assert(x.q.length<=40&&Number.isSafeInteger(x.n)&&x.n>=0,l.id);
 }
 const predictions=compilePaths({...l,items},lessons).map(path=>path.values);
 return {items,predictions,solo,story,answer,ask,later:{question,answer:n,prompt}};
}
module.exports=followup;
