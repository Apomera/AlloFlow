'use strict';
const {createHash}=require('node:crypto');
const {worked}=require('./paths.cjs');
// The numbers index the worked calculation. A letter selects a different task,
// never a difficulty level. Reuse familiar facts with a new prompt.
const sets={
 parts:['−','9:5 7:2 10:3 8:6 9:3 7:4','Slide [b] of [a] buttons away. How many stay?','Which buttons did you count?'],
 ten:['−','10:7 10:2 10:6 10:9 10:4 10:5','A strip has 10 spaces. [b] have stars. How many more stars will fill the strip?','Show the empty spaces.'],
 teen:['+','10:4 10:8 10:3 10:7 10:2 10:6','One bundle holds ten straws. There are [b] loose straws. How many straws altogether?','Where is the ten in your answer?'],
 bridge:['+','8:7 6:5 9:4 8:8 7:5 9:5','Join [a] red loops and [b] blue loops. How many loops in all?','What did you do with the loops left after making ten?'],
 back:['−','13:7 15:6 11:8 14:7 12:8 16:8','I have [a] tokens and spend [b]. How many tokens do I keep?','Show the part you took away after you reached ten.'],
 trade:['+','27:6 38:5 19:7 46:8 29:8 56:7','Put [b] more pins in a box of [a] pins. How many pins now?','Where did the new ten go?'],
 groups:['×','3:5 2:4 4:3 5:4 3:6 4:4','There are [a] teams with [b] runners each. How many runners altogether?','Show one team and then all the teams.'],
 share:['÷','15:3 12:4 16:2 24:4 8:4 12:3','Share [a] stickers equally among [b] friends. How many stickers does one friend get?','How can you check every sticker was used?'],
 half:['÷','14:2 6:2 12:2 8:2 16:2 10:2','A bag has [a] beads. Half are glass. How many glass beads are there?','Show two equal parts and point to one.'],
 tenths:['×','6:10 2:10 9:10 4:10 7:10 3:10','[a] of ten equal strips are green. What percent is green? Write the number before %.','How many squares in a hundred would be green?'],
 story:['−','13:7 12:4 15:6 11:8 17:10 14:9','There were [b] bikes. More arrived. Now there are [a] bikes. How many arrived?','Show how the start and the change make the end.'],
 box:['−','12:5 14:9 11:3 16:7 13:9 14:8','A number plus [b] makes [a]. Which number belongs in □ + [b] = [a]?','Put your number back in the empty space to check.'],
 line:['+','3:4 2:3 6:4 1:3 4:2 5:3','Start on [a]. Jump [b] spaces right on a number line. Where do you land?','Point to the start. Which space was your first jump?'],
 columns:['+','43:25 21:32 35:14 52:34 23:41 46:31','A shelf has [a] tall books and [b] short books. How many books in all?','Show which digits name tens and which name ones.'],
 unbundle:['−','32:6 45:9 24:8 61:7 53:5 41:8','I pack [a] cards, then remove [b] cards. How many are still packed?','Show how many tens and ones you have just before taking cards away.'],
 quarters:['÷','24:4 12:4 28:4 8:4 20:4 16:4','One quarter of [a] flags are gold. How many gold flags are there?','Show one of four equal parts.'],
 fraction:['×','3:3 4:2 2:3 6:2 5:3 5:2','[b] out of four equal rows of seats are full. There are [w] seats in all. How many seats are full?','How many seats are in one row? How many rows are full?'],
 factor:['÷','12:3 18:3 10:5 15:3 12:4 14:2','[b] equal rows hold [a] shells. Find the missing number in [b] × □ = [a].','How can multiplication check the length of a row?']
};
module.exports=lessons=>Object.fromEntries(lessons.map(l=>{
 if(!sets[l.id])return [l.id,require('./skill_adapter.cjs').adaptedGroupCards(l)];
 const [op,pairs,template,hint]=sets[l.id];
 const cards=pairs.split(' ').map(pair=>{
  const [a,b]=pair.split(':').map(Number);
  const q=template.replaceAll('[a]',a).replaceAll('[b]',b).replaceAll('[w]',4*a);
  const n={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
  const card=worked(l.id,[q,n,a+' '+op+' '+b],hint);
  if(l.id==='fraction')card.proof=4*a+' ÷ 4 = '+a+' · '+card.proof;
  if(l.id==='factor')card.proof+=' · '+b+' × '+n+' = '+a;
  if(l.id==='tenths')card.proof=a+'/10 = '+n+'/100 = '+n+'%';
  return card;
 });
 const questions=[...l.items,...l.follow.items,...l.paths.flatMap(p=>p.cards)].map(x=>x.q.replace('__','□'));
 if(cards.length!==6||new Set(cards.map(c=>c.n)).size!==6||cards.some(c=>questions.includes(c.q)))throw Error('Check exit cards for '+l.id);
 const key=createHash('sha256').update(JSON.stringify([l.paths,cards])).digest('hex');
 return [l.id,{key,cards}];
}));
